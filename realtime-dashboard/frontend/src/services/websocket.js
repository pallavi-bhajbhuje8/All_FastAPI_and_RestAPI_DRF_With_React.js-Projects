const WS_BASE = 'ws://localhost:8000';

export class RealtimeWS {
  constructor({ endpoint, token, room, onMessage, onOpen, onClose, onError }) {
    this.endpoint        = endpoint;
    this.token           = token;
    this.room            = room;
    this.onMessage       = onMessage;
    this.onOpen          = onOpen;
    this.onClose         = onClose;
    this.onError         = onError;
    this.ws              = null;
    this.reconnectTimer  = null;
    this.pingTimer       = null;
    this.reconnectDelay  = 2000;
    this.maxDelay        = 30000;
    this.shouldReconnect = true;
    this.isConnecting    = false;
    this.connectAttempts = 0;
  }

  connect() {
    // Prevent multiple simultaneous connection attempts
    if (this.isConnecting) return;
    if (this.ws?.readyState === WebSocket.OPEN) return;

    this.isConnecting = true;
    this.connectAttempts++;

    const params = new URLSearchParams({ token: this.token });
    if (this.room) params.append('room', this.room);
    const url = `${WS_BASE}${this.endpoint}?${params}`;

    console.log(`[WS] Connecting (attempt ${this.connectAttempts}): ${this.endpoint}`);

    try {
      this.ws = new WebSocket(url);
    } catch (e) {
      console.error(`[WS] Failed to create WebSocket: ${e}`);
      this.isConnecting = false;
      this._scheduleReconnect();
      return;
    }

    // Connection opened
    this.ws.onopen = () => {
      console.log(`[WS] Connected: ${this.endpoint}`);
      this.isConnecting    = false;
      this.reconnectDelay  = 2000;
      this.connectAttempts = 0;
      this.onOpen?.();

      // Client-side ping every 25s
      this._startPing();
    };

    // Message received
    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // Handle server ping
        if (data.type === 'ping') {
          this.ws?.send(JSON.stringify({ type: 'pong' }));
          return;
        }
        this.onMessage?.(data);
      } catch (e) {
        console.error(`[WS] Parse error:`, e);
      }
    };

    // Connection closed
    this.ws.onclose = (event) => {
      console.log(`[WS] Closed: ${this.endpoint} code=${event.code}`);
      this.isConnecting = false;
      this._stopPing();
      this.onClose?.();

      // Don't reconnect if closed intentionally or auth failed
      if (!this.shouldReconnect || event.code === 4001) {
        console.log(`[WS] Not reconnecting (code=${event.code})`);
        return;
      }

      this._scheduleReconnect();
    };

    // Connection error
    this.ws.onerror = (e) => {
      // Only log — onclose will handle reconnect
      console.warn(`[WS] Error on ${this.endpoint}`);
      this.isConnecting = false;
      this.onError?.(e);
    };
  }

  _scheduleReconnect() {
    clearTimeout(this.reconnectTimer);

    console.log(`[WS] Reconnecting in ${this.reconnectDelay}ms: ${this.endpoint}`);

    this.reconnectTimer = setTimeout(() => {
      // Exponential backoff
      this.reconnectDelay = Math.min(this.reconnectDelay * 1.5, this.maxDelay);
      this.connect();
    }, this.reconnectDelay);
  }

  _startPing() {
    this._stopPing();
    this.pingTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 25000);
  }

  _stopPing() {
    clearInterval(this.pingTimer);
    this.pingTimer = null;
  }

  send(data) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
      return true;
    }
    return false;
  }

  disconnect() {
    this.shouldReconnect = false;
    this._stopPing();
    clearTimeout(this.reconnectTimer);
    if (this.ws) {
      this.ws.onclose = null; // Prevent reconnect trigger
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }
  }
}