/**
 * WebSocket Manager — Production-grade
 *
 * Fixes:
 * 1. Connects to correct host (proxied through Vite → Django)
 * 2. Stops infinite reconnect loops
 * 3. Exponential backoff with max retry limit
 * 4. Proper cleanup on unmount
 * 5. Connection state tracking
 * 6. Graceful degradation when backend is offline
 */

const WS_CONFIG = {
  maxRetries:       5,          // stop after N failures
  baseDelay:        1000,       // first retry after 1s
  maxDelay:         30000,      // cap at 30s
  backoffMultiplier: 2,         // exponential: 1s → 2s → 4s → 8s → 16s → stop
  pingInterval:     25000,      // keepalive ping every 25s
  connectTimeout:   10000,      // give up connecting after 10s
}

const STATES = {
  IDLE:         'idle',
  CONNECTING:   'connecting',
  CONNECTED:    'connected',
  DISCONNECTED: 'disconnected',
  FAILED:       'failed',       // max retries exceeded — stop trying
}

class WebSocketManager {
  constructor() {
    this._sockets   = {}   // key → WebSocket instance
    this._meta      = {}   // key → { state, retries, delay, timers... }
    this._listeners = {}   // key → Set of callback functions
  }

  // ─── Public API ──────────────────────────────────

  /**
   * Connect to a WebSocket endpoint.
   * Safe to call multiple times — no duplicate connections.
   *
   * @param {string}   key       Unique identifier (e.g. 'notifications')
   * @param {string}   path      WS path WITHOUT leading slash (e.g. 'notifications/')
   * @param {function} onMessage Callback(data) for incoming messages
   */
  connect(key, path, onMessage) {
    if (!path) return
    if (!key)  return

    // Register the listener
    if (!this._listeners[key]) this._listeners[key] = new Set()
    this._listeners[key].add(onMessage)

    // Already connected or connecting → skip
    const meta = this._meta[key]
    if (
      meta?.state === STATES.CONNECTING ||
      meta?.state === STATES.CONNECTED
    ) {
      return
    }

    // Max retries exceeded → don't try again automatically
    if (meta?.state === STATES.FAILED) {
      console.warn(`[WS] ${key}: max retries exceeded. Call reconnect() to retry manually.`)
      return
    }

    this._openSocket(key, path)
  }

  /**
   * Send JSON data through a socket.
   */
  send(key, data) {
    const ws = this._sockets[key]
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data))
      return true
    }
    console.warn(`[WS] ${key}: cannot send — socket not open (state: ${this._meta[key]?.state})`)
    return false
  }

  /**
   * Remove a specific listener without closing the socket.
   */
  removeListener(key, onMessage) {
    this._listeners[key]?.delete(onMessage)
  }

  /**
   * Disconnect a socket completely and clear all state.
   */
  disconnect(key) {
    this._clearTimers(key)
    const ws = this._sockets[key]
    if (ws) {
      ws.onopen    = null
      ws.onmessage = null
      ws.onclose   = null
      ws.onerror   = null
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close(1000, 'Client disconnect')
      }
      delete this._sockets[key]
    }
    delete this._meta[key]
    delete this._listeners[key]
    console.log(`[WS] ${key}: disconnected and cleaned up`)
  }

  /**
   * Disconnect all sockets (call on app unmount / logout).
   */
  disconnectAll() {
    Object.keys(this._sockets).forEach(k => this.disconnect(k))
  }

  /**
   * Manually retry a failed connection.
   */
  reconnect(key, path) {
    if (this._meta[key]) {
      this._meta[key].state   = STATES.IDLE
      this._meta[key].retries = 0
      this._meta[key].delay   = WS_CONFIG.baseDelay
    }
    this._openSocket(key, path)
  }

  /**
   * Get the current state of a connection.
   */
  getState(key) {
    return this._meta[key]?.state ?? STATES.IDLE
  }

  // ─── Private ────────────────────────────────────

  _getUrl(path) {
    const token   = this._getToken()
    const isHttps = window.location.protocol === 'https:'
    const proto   = isHttps ? 'wss:' : 'ws:'
    const host    = window.location.host  // e.g. "localhost:5173"
    // Vite proxies /ws → ws://localhost:8000/ws
    return `${proto}//${host}/ws/${path}${token ? `?token=${token}` : ''}`
  }

  _getToken() {
    try {
      const raw = localStorage.getItem('nexusflow-auth')
      if (!raw) return null
      const { state } = JSON.parse(raw)
      return state?.tokens?.access ?? null
    } catch {
      return null
    }
  }

  _openSocket(key, path) {
    // Initialise meta record
    if (!this._meta[key]) {
      this._meta[key] = {
        state:   STATES.IDLE,
        retries: 0,
        delay:   WS_CONFIG.baseDelay,
        path,
        timers:  {},
      }
    }

    const meta = this._meta[key]
    meta.state  = STATES.CONNECTING
    meta.path   = path

    const url = this._getUrl(path)
    console.log(`[WS] ${key}: connecting → ${url.split('?')[0]}`)  // hide token in logs

    let ws
    try {
      ws = new WebSocket(url)
    } catch (err) {
      console.error(`[WS] ${key}: failed to construct WebSocket`, err)
      this._scheduleReconnect(key)
      return
    }

    this._sockets[key] = ws

    // ── Connection timeout ──────────────────────────
    meta.timers.connect = setTimeout(() => {
      if (meta.state === STATES.CONNECTING) {
        console.warn(`[WS] ${key}: connection timeout`)
        ws.close()
      }
    }, WS_CONFIG.connectTimeout)

    // ── Event handlers ──────────────────────────────
    ws.onopen = () => {
      clearTimeout(meta.timers.connect)
      meta.state   = STATES.CONNECTED
      meta.retries = 0
      meta.delay   = WS_CONFIG.baseDelay
      console.log(`[WS] ${key}: ✅ connected`)

      // Start keepalive ping
      meta.timers.ping = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' }))
        }
      }, WS_CONFIG.pingInterval)
    }

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data?.type === 'pong') return   // ignore keepalive replies
        this._listeners[key]?.forEach(cb => {
          try { cb(data) } catch (e) { console.error(`[WS] ${key} listener error`, e) }
        })
      } catch {
        // Non-JSON frame — ignore
      }
    }

    ws.onclose = (event) => {
      clearTimeout(meta.timers.connect)
      clearInterval(meta.timers.ping)

      const wasClean = event.wasClean && event.code === 1000
      console.log(`[WS] ${key}: closed (code=${event.code}, clean=${wasClean})`)

      if (wasClean || meta.state === STATES.FAILED) {
        // Normal close or already failed → don't reconnect
        meta.state = STATES.DISCONNECTED
        return
      }

      meta.state = STATES.DISCONNECTED
      this._scheduleReconnect(key)
    }

    ws.onerror = () => {
      // onerror always fires before onclose — let onclose handle reconnect
      if (meta.state !== STATES.FAILED) {
        console.warn(`[WS] ${key}: connection error`)
      }
    }
  }

  _scheduleReconnect(key) {
    const meta = this._meta[key]
    if (!meta) return

    meta.retries++

    if (meta.retries > WS_CONFIG.maxRetries) {
      meta.state = STATES.FAILED
      console.error(
        `[WS] ${key}: ❌ max retries (${WS_CONFIG.maxRetries}) exceeded. ` +
        `Backend may be offline. Stopping reconnection.`
      )
      return
    }

    const delay = Math.min(meta.delay, WS_CONFIG.maxDelay)
    meta.delay  = Math.min(delay * WS_CONFIG.backoffMultiplier, WS_CONFIG.maxDelay)

    console.log(
      `[WS] ${key}: retry ${meta.retries}/${WS_CONFIG.maxRetries} in ${delay}ms`
    )

    meta.timers.reconnect = setTimeout(() => {
      if (meta.state !== STATES.FAILED) {
        this._openSocket(key, meta.path)
      }
    }, delay)
  }

  _clearTimers(key) {
    const meta = this._meta[key]
    if (!meta?.timers) return
    clearTimeout(meta.timers.connect)
    clearTimeout(meta.timers.reconnect)
    clearInterval(meta.timers.ping)
  }
}

// Singleton — one manager for the entire app
export const wsManager = new WebSocketManager()

// Clean up on page unload
window.addEventListener('beforeunload', () => wsManager.disconnectAll())