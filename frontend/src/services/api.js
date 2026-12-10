import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Una sesión caducada debe limpiarse completa: si solo borramos el token,
      // el usuario persistido sigue pareciendo autenticado en el router.
      const hadToken = Boolean(localStorage.getItem('token'))
      localStorage.removeItem('token')
      localStorage.removeItem('medapp_user')

      if (hadToken && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth:expired'))
      }
    }
    return Promise.reject(error)
  }
)

export default api