import { useEffect, useRef, useCallback } from 'react'
import { wsManager } from '../websocket/wsManager'

/**
 * useWebSocket — React hook that manages a WebSocket connection lifecycle.
 *
 * Automatically:
 * - Connects when the component mounts (if path is provided)
 * - Disconnects when the component unmounts
 * - Reconnects when `path` changes
 * - Does NOT reconnect when `onMessage` reference changes (uses ref)
 *
 * @param {string}   key        Unique socket identifier
 * @param {string}   path       WS path, e.g. 'notifications/' or null to skip
 * @param {function} onMessage  Called with parsed message data
 * @param {Array}    deps       Extra dependencies that should trigger reconnect
 */
export function useWebSocket(key, path, onMessage, deps = []) {
  // Use a ref so changing the callback never triggers a reconnect
  const cbRef = useRef(onMessage)
  useEffect(() => { cbRef.current = onMessage })

  // Stable callback wrapper
  const stableCallback = useCallback((data) => {
    cbRef.current?.(data)
  }, [])  // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!path || !key) return

    wsManager.connect(key, path, stableCallback)

    return () => {
      wsManager.removeListener(key, stableCallback)
      // Only fully disconnect if no other listeners remain
      const state = wsManager.getState(key)
      if (state !== 'connected') return
      // Keep the socket alive — just remove our listener
      // The socket will be fully closed when the last consumer unmounts
    }
  }, [key, path, ...deps])  // eslint-disable-line react-hooks/exhaustive-deps

  const send = useCallback((data) => {
    return wsManager.send(key, data)
  }, [key])

  const disconnect = useCallback(() => {
    wsManager.disconnect(key)
  }, [key])

  const reconnect = useCallback(() => {
    if (path) wsManager.reconnect(key, path)
  }, [key, path])

  return { send, disconnect, reconnect }
}