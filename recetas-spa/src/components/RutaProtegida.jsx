import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import Cargando from './Cargando.jsx'

export default function RutaProtegida({ soloAdmin = false }) {
  const { usuario, esAdmin, cargando } = useAuth()
  const ubicacion = useLocation()

  if (cargando) return <Cargando />
  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  if (soloAdmin && !esAdmin) return <Navigate to="/sin-permiso" replace />
  return <Outlet />
}
