import { useState, useEffect } from 'react'
import { taskService } from '../services/taskService'

export const useTasks = (boardId, columnId = null) => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (boardId) {
      fetchTasks()
    }
  }, [boardId, columnId])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const data = await taskService.getTasks(boardId, columnId)
      setTasks(data.results || [])
      setError(null)
    } catch (err) {
      setError(err)
      console.error('Failed to fetch tasks:', err)
    } finally {
      setLoading(false)
    }
  }

  return { tasks, loading, error, refetch: fetchTasks }
}