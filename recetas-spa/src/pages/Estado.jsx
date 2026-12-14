import { useCarga } from '../hooks/useCarga.js'

// Página de diagnóstico: muestra si el API y la base de datos responden.
export default function Estado() {
  const { datos, cargando, error } = useCarga('/health')

  if (cargando) return <p>Comprobando…</p>
  if (error) return <p role="alert">No se pudo contactar la API: {error.message}</p>

  const bd = datos.baseDeDatos
  return (
    <section>
      <h2>Estado del sistema</h2>
      <ul>
        <li>
          API: <strong>{datos.estado}</strong>
        </li>
        <li>
          Base de datos conectada: <strong>{bd.conectada ? 'sí' : 'no'}</strong>
        </li>
        <li>Versión: {bd.version}</li>
        <li>Tablas: {bd.tablas}</li>
        <li>
          Recetas: {bd.recetas} · Usuarios: {bd.usuarios}
        </li>
      </ul>
    </section>
  )
}
