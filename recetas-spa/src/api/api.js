import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  // Envía los arreglos como ?ingredientes=1&ingredientes=2, que es el formato que entiende ASP.NET.
  paramsSerializer: { indexes: null },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Cuando una petición falla: se deja un mensaje claro en error.message
// y los errores de validación por campo en error.errores.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const datos = error.response?.data ?? {}
    error.message = datos.detail || datos.title || 'No se pudo contactar al servidor.'
    error.errores = datos.errors ?? {}

    // Token vencido o inválido: se cierra la sesión y se envía al login.
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }

    return Promise.reject(error)
  },
)

export default api
