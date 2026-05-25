import { useEffect, useRef, useCallback } from 'react'
import useNotificationStore from '../store/notificationStore'
import soundEngine from '../sounds/SoundEngine'

// ── Config ────────────────────────────────────────────────────────────────────
// In development, connect DIRECTLY to backend (not through Vite proxy)
// because Vite proxy for WebSocket can be unreliable.
const WS_DIRECT   = 'ws://localhost:8000'
const MAX_RETRIES = 10
const DELAYS      = [1000, 2000, 3000, 5000, 8000, 13000, 21000, 30000]

export default function useWebSocket(userId = 'user_1') {
  const wsRef        = useRef(null)
  const retryRef     = useRef(0)
  const retryTimer   = useRef(null)
  const pingTimer    = useRef(null)
  const unmounted    = useRef(false)
  const connecting   = useRef(false)

  const {
    addNotificationRealtime,
    addToast,
    updateFromWsEvent,
    setWsConnected,
    setWsReconnecting,
  } = useNotificationStore()

  // ── Stop ping ─────────────────────────────────────────────────────────────
  const stopPing = useCallback(() => {
    if (pingTimer.current) {
      clearInterval(pingTimer.current)
      pingTimer.current = null
    }
  }, [])

  // ── Start ping every 20s to keep connection alive ─────────────────────────
  const startPing = useCallback(() => {
    stopPing()
    pingTimer.current = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({ event: 'ping' }))
        } catch {}
      }
    }, 20000)
  }, [stopPing])

  // ── Cleanup current socket ────────────────────────────────────────────────
  const cleanup = useCallback(() => {
    stopPing()
    if (retryTimer.current) {
      clearTimeout(retryTimer.current)
      retryTimer.current = null
    }
    if (wsRef.current) {
      // Remove listeners before closing to prevent reconnect loop
      wsRef.current.onclose   = null
      wsRef.current.onerror   = null
      wsRef.current.onmessage = null
      wsRef.current.onopen    = null
      if (
        wsRef.current.readyState === WebSocket.OPEN ||
        wsRef.current.readyState === WebSocket.CONNECTING
      ) {
        wsRef.current.close(1000, 'cleanup')
      }
      wsRef.current = null
    }
  }, [stopPing])

  // ── Schedule reconnect ────────────────────────────────────────────────────
  const scheduleReconnect = useCallback(() => {
    if (unmounted.current) return
    if (retryRef.current >= MAX_RETRIES) {
      setWsReconnecting(false)
      console.warn('WS: max retries reached')
      return
    }

    const delay = DELAYS[Math.min(retryRef.current, DELAYS.length - 1)]
    console.log(`WS: reconnecting in ${delay}ms (attempt ${retryRef.current + 1})`)
    setWsReconnecting(true)

    retryTimer.current = setTimeout(() => {
      retryRef.current++
      connect() // eslint-disable-line no-use-before-define
    }, delay)
  }, []) // eslint-disable-line

  // ── Main connect function ─────────────────────────────────────────────────
  const connect = useCallback(() => {
    if (unmounted.current) return
    if (connecting.current) return
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    connecting.current = true

    // Always connect directly to backend in dev
    const url = `${WS_DIRECT}/notifications/ws/${userId}`
    console.log(`WS: connecting to ${url}`)

    let ws
    try {
      ws = new WebSocket(url)
      wsRef.current = ws
    } catch (err) {
      console.error('WS: failed to create socket:', err)
      connecting.current = false
      scheduleReconnect()
      return
    }

    // ── onopen ───────────────────────────────────────────────────────
    ws.onopen = () => {
      if (unmounted.current) { ws.close(); return }
      console.log('WS: connected ✅')
      connecting.current = false
      retryRef.current   = 0
      setWsConnected(true)
      setWsReconnecting(false)
      startPing()
      // Init audio context (needs user interaction — WS connect counts)
      soundEngine.init()
    }

    // ── onmessage ────────────────────────────────────────────────────
    ws.onmessage = (e) => {
      if (unmounted.current) return
      try {
        const msg   = JSON.parse(e.data)
        const event = msg.event
        const data  = msg.data || {}

        switch (event) {
          case 'new_notification': {
            addNotificationRealtime(data.notification, data.unread_count)
            addToast({
              type:     data.notification.type,
              title:    data.notification.title,
              message:  data.notification.message,
              priority: data.notification.priority,
            })
            break
          }

          case 'notification_read':
          case 'all_read':
          case 'notification_deleted': {
            updateFromWsEvent(event, data)
            break
          }

          case 'connected': {
            console.log('WS auth:', data.message)
            break
          }

          case 'pong': {
            // heartbeat OK
            break
          }

          default:
            break
        }
      } catch (err) {
        console.warn('WS: message parse error:', err)
      }
    }

    // ── onerror ──────────────────────────────────────────────────────
    ws.onerror = (err) => {
      // Don't log the full event object (it's noisy in Firefox)
      console.warn('WS: connection error (will retry)')
      connecting.current = false
    }

    // ── onclose ──────────────────────────────────────────────────────
    ws.onclose = (e) => {
      if (unmounted.current) return
      connecting.current = false
      setWsConnected(false)
      stopPing()

      console.log(`WS: closed (code=${e.code} clean=${e.wasClean})`)

      // Reconnect unless closed cleanly by us
      if (e.code !== 1000 && e.code !== 1001) {
        scheduleReconnect()
      }
    }
  }, [
    userId,
    addNotificationRealtime,
    addToast,
    updateFromWsEvent,
    setWsConnected,
    setWsReconnecting,
    startPing,
    stopPing,
    scheduleReconnect,
  ])

  // ── Mount / unmount ───────────────────────────────────────────────────────
  useEffect(() => {
    unmounted.current  = false
    retryRef.current   = 0
    connecting.current = false

    // Small delay to let React finish rendering before connecting
    const initTimer = setTimeout(connect, 300)

    return () => {
      unmounted.current = true
      clearTimeout(initTimer)
      cleanup()
      setWsConnected(false)
      setWsReconnecting(false)
    }
  }, [userId]) // eslint-disable-line react-hooks/exhaustive-deps

  return wsRef
}