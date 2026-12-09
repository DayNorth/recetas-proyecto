import { useState } from 'react'
import { Badge, Button, Form, Table } from 'react-bootstrap'
import { api, consulta } from '../../api/client.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useAvisos } from '../../components/Avisos.jsx'
import Cargando, { ErrorCarga } from '../../components/Cargando.jsx'
import Paginacion from '../../components/Paginacion.jsx'
import { useCarga } from '../../hooks/useCarga.js'

const fecha = (f) => (f ? new Date(f).toLocaleDateString('es-CR') : '—')

// RF-21 Gestionar usuarios: buscar, suspender y reactivar cuentas.
export default function AdminUsuarios() {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const [texto, setTexto] = useState('')
  const [filtro, setFiltro] = useState({ q: '', estado: '', rol: '', pagina: 1 })
  const [enviando, setEnviando] = useState(false)
  const url = `/api/admin/usuarios${consulta({ ...filtro, tamano: 20 })}`
  const { datos, error, cargando, recargar } = useCarga(() => api.get(url), url)
  const filtrar = (cambio) => setFiltro({ ...filtro, q: texto.trim(), pagina: 1, ...cambio })

  const alternar = async (u) => {
    if (u.activo && !window.confirm(`¿Suspender la cuenta de ${u.nombre} ${u.apellidos}? Perderá el acceso de inmediato.`)) return
    setEnviando(true)
    try {
      await api.put(`/api/admin/usuarios/${u.usuarioId}/estado`, { activo: !u.activo })
      avisar(u.activo ? 'Cuenta suspendida.' : 'Cuenta activada.')
      recargar()
    } catch (e) { avisar(e.message, 'danger') } finally { setEnviando(false) }
  }

  return (
    <>
      <h1 className="h3 mb-3">Usuarios</h1>
      <Form className="d-flex flex-wrap gap-2 mb-3" role="search" onSubmit={(e) => { e.preventDefault(); filtrar({}) }}>
        <Form.Control type="search" style={{ maxWidth: '22rem' }} placeholder="Nombre o correo" aria-label="Buscar usuarios"
          value={texto} onChange={(e) => setTexto(e.target.value)} />
        <Form.Select className="w-auto" aria-label="Estado" value={filtro.estado} onChange={(e) => filtrar({ estado: e.target.value })}>
          <option value="">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="suspendido">Suspendidos</option>
        </Form.Select>
        <Form.Select className="w-auto" aria-label="Rol" value={filtro.rol} onChange={(e) => filtrar({ rol: e.target.value })}>
          <option value="">Todos los roles</option>
          <option value="USUARIO">Usuarios</option>
          <option value="ADMIN">Administradores</option>
        </Form.Select>
        <Button type="submit">Buscar</Button>
      </Form>
      {cargando && !datos && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">No hay usuarios con esos filtros.</p>}
      {datos?.items.length > 0 && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Registro</th><th>Último acceso</th><th>Estado</th><th><span className="visually-hidden">Acciones</span></th></tr></thead>
            <tbody>
              {datos.items.map((u) => (
                <tr key={u.usuarioId}>
                  <td>{u.nombre} {u.apellidos}</td>
                  <td className="text-muted">{u.correo}</td>
                  <td>{u.rol === 'ADMIN' ? 'Administrador' : 'Usuario'}</td>
                  <td>{fecha(u.fechaRegistro)}</td>
                  <td>{fecha(u.ultimoAcceso)}</td>
                  <td><Badge bg={u.activo ? 'success' : 'secondary'}>{u.activo ? 'Activo' : 'Suspendido'}</Badge></td>
                  <td className="text-end">
                    {u.usuarioId === usuario.usuarioId
                      ? <span className="small text-muted">Su cuenta</span>
                      : <Button size="sm" disabled={enviando} variant={u.activo ? 'outline-danger' : 'outline-success'} onClick={() => alternar(u)}>{u.activo ? 'Suspender' : 'Activar'}</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
      {datos && <Paginacion pagina={datos.pagina} tamano={datos.tamano} total={datos.total} onCambio={(pagina) => setFiltro({ ...filtro, pagina })} />}
    </>
  )
}
