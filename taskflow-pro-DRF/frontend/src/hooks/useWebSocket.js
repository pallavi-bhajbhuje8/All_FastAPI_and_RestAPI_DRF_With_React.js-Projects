import { useEffect, useRef, useCallback } from 'react'
import toast from 'react-hot-toast'

export function useWebSocket(onMessage) {
  const wsRef = useRef(null)
  const reconnectRef = useRef(null)

  const connect = useCallback(() => {
    const token = localStorage.getItem('access_token')
    if (!token) return

    const wsUrl = `ws://localhost:8000/ws/tasks/?token=${token}`
    wsRef.current = new WebSocket(wsUrl)

    wsRef.current.onopen = () => {
      console.log('✅ WebSocket connected')
      // Heartbeat ping
      const ping = setInterval(() => {
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({ type: 'ping' }))
        }
      }, 30000)
      wsRef.current._ping = ping
    }

    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type !== 'pong' && data.type !== 'connected') {
          onMessage?.(data)
        }
      } catch {}
    }

    wsRef.current.onclose = () => {
      // Reconnect after 3 seconds
      reconnectRef.current = setTimeout(connect, 3000)
    }

    wsRef.current.onerror = () => {
      wsRef.current?.close()
    }
  }, [onMessage])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectRef.current)
      if (wsRef.current?._ping) clearInterval(wsRef.current._ping)
      wsRef.current?.close()
    }
  }, [connect])

  return wsRef
}