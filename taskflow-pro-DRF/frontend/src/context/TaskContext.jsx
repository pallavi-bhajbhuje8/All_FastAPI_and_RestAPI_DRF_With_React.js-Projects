import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import toast from 'react-hot-toast'
import { tasksAPI } from '../api/tasks'
import { categoriesAPI } from '../api/categories'
import { useAuth } from './AuthContext'

const TaskContext = createContext(null)

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([])
  const [boardData, setBoardData] = useState({ pending: [], in_progress: [], completed: [] })
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', category: '' })
  const { user } = useAuth()

  // Fetch all tasks
  const fetchTasks = useCallback(async (params = {}) => {
    setLoading(true)
    try {
      const { data } = await tasksAPI.getAll({ ...filters, ...params })
      setTasks(data.results || data)
    } catch (err) {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Fetch tasks grouped by status for board view
  const fetchBoardData = useCallback(async (search = '') => {
    setLoading(true)
    try {
      const { data } = await tasksAPI.getByStatus({ search })
      setBoardData(data)
    } catch (err) {
      toast.error('Failed to load board')
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch categories
  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await categoriesAPI.getAll()
      setCategories(data.results || data)
    } catch (err) {
      console.error('Failed to fetch categories:', err)
    }
  }, [])

  // Create task
  const createTask = useCallback(async (taskData) => {
    const { data } = await tasksAPI.create(taskData)
    setTasks(prev => [data, ...prev])
    toast.success('Task created! ✨')
    return data
  }, [])

  // Update task
  const updateTask = useCallback(async (id, taskData) => {
    const { data } = await tasksAPI.update(id, taskData)
    setTasks(prev => prev.map(t => t.id === id ? data : t))
    toast.success('Task updated!')
    return data
  }, [])

  // Delete task
  const deleteTask = useCallback(async (id) => {
    await tasksAPI.delete(id)
    setTasks(prev => prev.filter(t => t.id !== id))
    toast.success('Task deleted.')
  }, [])

  // Update status
  const updateStatus = useCallback(async (id, status) => {
    const { data } = await tasksAPI.updateStatus(id, status)
    setTasks(prev => prev.map(t => t.id === id ? data : t))
    return data
  }, [])

  // Create category
  const createCategory = useCallback(async (categoryData) => {
    const { data } = await categoriesAPI.create(categoryData)
    setCategories(prev => [...prev, data])
    toast.success('Category created!')
    return data
  }, [])

  // Delete category
  const deleteCategory = useCallback(async (id) => {
    await categoriesAPI.delete(id)
    setCategories(prev => prev.filter(c => c.id !== id))
    toast.success('Category deleted.')
  }, [])

  // Initialize on mount
  useEffect(() => {
    if (user) {
      fetchCategories()
    }
  }, [user, fetchCategories])

  return (
    <TaskContext.Provider value={{
      tasks, boardData, categories, loading, filters,
      setFilters, fetchTasks, fetchBoardData, fetchCategories,
      createTask, updateTask, deleteTask, updateStatus,
      createCategory, deleteCategory, setBoardData
    }}>
      {children}
    </TaskContext.Provider>
  )
}

export const useTasks = () => {
  const context = useContext(TaskContext)
  if (!context) throw new Error('useTasks must be used within TaskProvider')
  return context
}