import { useState, useEffect } from 'react'
import { projectService } from '../services/projectService'

export const useProjects = (organizationId = null) => {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchProjects()
  }, [organizationId])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const data = await projectService.getProjects(organizationId)
      setProjects(data.results || [])
      setError(null)
    } catch (err) {
      setError(err)
      console.error('Failed to fetch projects:', err)
    } finally {
      setLoading(false)
    }
  }

  return { projects, loading, error, refetch: fetchProjects }
}