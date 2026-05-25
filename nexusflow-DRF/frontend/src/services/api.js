import axios from 'axios'

// ── Base instance ─────────────────────────────────────
const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept':       'application/json',
  },
})

// ── Request interceptor: attach token ─────────────────
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Don't override Content-Type for FormData (image uploads)
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
    }

    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor: handle 401 + token refresh ──
let isRefreshing   = false
let refreshQueue   = []

const processQueue = (error, token = null) => {
  refreshQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error)
    else resolve(token)
  })
  refreshQueue = []
}

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const original = error.config

    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          refreshQueue.push({ resolve, reject })
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`
          return api(original)
        })
      }

      original._retry  = true
      isRefreshing     = true

      try {
        const refresh = getRefreshToken()
        if (!refresh) throw new Error('No refresh token')

        const res      = await axios.post('/api/auth/token/refresh/', { refresh })
        const newToken = res.data.access

        saveAccessToken(newToken)
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`
        processQueue(null, newToken)

        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)

      } catch (refreshError) {
        processQueue(refreshError, null)
        clearTokens()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// ── Token helpers ─────────────────────────────────────
function getAccessToken() {
  try {
    const raw = localStorage.getItem('nexusflow-auth')
    if (!raw) return null
    return JSON.parse(raw)?.state?.tokens?.access || null
  } catch {
    return null
  }
}

function getRefreshToken() {
  try {
    const raw = localStorage.getItem('nexusflow-auth')
    if (!raw) return null
    return JSON.parse(raw)?.state?.tokens?.refresh || null
  } catch {
    return null
  }
}

function saveAccessToken(token) {
  try {
    const raw = localStorage.getItem('nexusflow-auth')
    if (!raw) return
    const parsed = JSON.parse(raw)
    parsed.state.tokens.access = token
    localStorage.setItem('nexusflow-auth', JSON.stringify(parsed))
  } catch {}
}

function clearTokens() {
  localStorage.removeItem('nexusflow-auth')
}

export default api