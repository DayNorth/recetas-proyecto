import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/api.js'

const AuthContext = createContext(null)

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setCargando(false)
      return
    }
    api
      .get('/auth/me')
      .then((respuesta) => setUsuario(respuesta.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setCargando(false))
  }, [])

  async function iniciarSesion(correo, password) {
    const respuesta = await api.post('/auth/login', { correo, password })
    localStorage.setItem('token', respuesta.data.token)
    setUsuario(respuesta.data.usuario)
  }

  async function cerrarSesion() {
    try {
      await api.post('/auth/logout')
    } catch {
      // Aunque el servidor falle, la sesión se cierra en el navegador.
    }
    localStorage.removeItem('token')
    setUsuario(null)
  }

  const esAdmin = usuario?.rol === 'ADMIN'

  return (
    <AuthContext.Provider
      value={{ usuario, setUsuario, esAdmin, cargando, iniciarSesion, cerrarSesion }}
    >
      {children}
    </AuthContext.Provider>
  )
}
