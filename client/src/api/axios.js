import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 60000,  // 60s — AI verify endpoint can take up to 45s on large ZIPs
})

// attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexafian_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// handle 401 globally — clear token and redirect to login
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nexafian_token')
      localStorage.removeItem('nexafian_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default API
