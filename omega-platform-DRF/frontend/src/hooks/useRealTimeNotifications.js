import { useEffect } from 'react'
import { useWebSocket } from './useWebSocket'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'

export const useRealTimeNotifications = () => {
  const { isConnected, lastMessage } = useWebSocket('ws://localhost:8000/ws/notifications/')
  const dispatch = useDispatch()

  useEffect(() => {
    if (lastMessage) {
      // Handle real-time notification
      const notification = lastMessage.notification
      
      if (notification) {
        // Show toast
        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-gray-900 border border-gray-800 shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>
            <div className="flex-1 w-0 p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5">
                  <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                    🔔
                  </div>
                </div>
                <div className="ml-3 flex-1">
                  <p className="text-sm font-medium text-white">
                    {notification.title}
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    {notification.message}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex border-l border-gray-800">
              <button
                onClick={() => toast.dismiss(t.id)}
                className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-blue-400 hover:text-blue-300 focus:outline-none"
              >
                Close
              </button>
            </div>
          </div>
        ))

        // Update Redux store if needed
        // dispatch(addNotification(notification))
      }
    }
  }, [lastMessage, dispatch])

  return { isConnected }
}