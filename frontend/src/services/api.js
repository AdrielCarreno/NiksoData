import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password, firstName, lastName) =>
    api.post('/auth/register', { email, password, firstName, lastName }),
  getMe: () => api.get('/auth/me')
}

export const userService = {
  getCredits: () => api.get('/user/credits'),
  getCreditHistory: (limit = 50) => api.get(`/user/credits/history?limit=${limit}`)
}

export const projectService = {
  getProjects: () => api.get('/projects'),
  getProject: (id) => api.get(`/projects/${id}`),
  createProject: (data) => api.post('/projects', data),
  deleteProject: (id) => api.delete(`/projects/${id}`)
}

export const scrapeService = {
  start: (projectId) => api.post('/scrape/start', { projectId }),
  getStatus: (id) => api.get(`/scrape/status/${id}`),
  cancel: (id) => api.post(`/scrape/cancel/${id}`)
}

export const paymentService = {
  getPackages: () => api.get('/payments/packages'),
  createPayment: (packageName, provider) =>
    api.post('/payments/create', { package: packageName, provider })
}

export const exportService = {
  exportCSV: (projectId) =>
    api.get(`/export/${projectId}/csv`, { responseType: 'blob' }),
  exportJSON: (projectId) =>
    api.get(`/export/${projectId}/json`, { responseType: 'blob' })
}

export default api
