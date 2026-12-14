import { useState } from 'react'
import { Badge, Button, Form, Table } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useAvisos } from '../../components/Avisos.jsx'
import Cargando, { ErrorCarga } from '../../components/Cargando.jsx'
import Paginacion from '../../components/Paginacion.jsx'
import { useCarga } from '../../hooks/useCarga.js'
import { formatearFecha } from '../../utils/formato.js'

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth()
  const avisar = useAvisos()
  const [texto, setTexto] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState('')
  const [rol, setRol] = useState('')
  const [pagina, setPagina] = useState(1)
  const { datos, cargando, error, recargar } = useCarga('/admin/usuarios', {
    q: busqueda || undefined,
    estado: estado || undefined,
    rol: rol || undefined,
    pagina,
    tamano: 20,
  })

  function buscar(evento) {
    evento.preventDefault()
    setBusqueda(texto.trim())
    setPagina(1)
  }

  async function alternarEstado(usuario) {
    if (usuario.activo && !window.confirm(`¿Suspender la cuenta de ${usuario.nombre}?`)) return
    try {
      await api.put(`/admin/usuarios/${usuario.usuarioId}/estado`, { activo: !usuario.activo })
      avisar(usuario.activo ? 'Cuenta suspendida.' : 'Cuenta activada.')
      recargar()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  return (
    <>
      <h1 className="h3 mb-3">Usuarios</h1>
      <Form className="d-flex flex-wrap gap-2 mb-3" role="search" onSubmit={buscar}>
        <Form.Control
          type="search"
          className="buscador-usuarios"
          placeholder="Nombre o correo"
          aria-label="Buscar usuarios"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <Form.Select
          className="w-auto"
          aria-label="Estado"
          value={estado}
          onChange={(e) => {
            setEstado(e.target.value)
            setPagina(1)
          }}
        >
          <option value="">Todos los estados</option>
          <option value="activo">Activos</option>
          <option value="suspendido">Suspendidos</option>
        </Form.Select>
        <Form.Select
          className="w-auto"
          aria-label="Rol"
          value={rol}
          onChange={(e) => {
            setRol(e.target.value)
            setPagina(1)
          }}
        >
          <option value="">Todos los roles</option>
          <option value="USUARIO">Usuarios</option>
          <option value="ADMIN">Administradores</option>
        </Form.Select>
        <Button type="submit">Buscar</Button>
      </Form>

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">No hay usuarios con esos filtros.</p>}

      {datos?.items.length > 0 && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Registro</th>
                <th>Último acceso</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {datos.items.map((usuario) => (
                <tr key={usuario.usuarioId}>
                  <td>
                    {usuario.nombre} {usuario.apellidos}
                  </td>
                  <td className="text-muted">{usuario.correo}</td>
                  <td>{usuario.rol === 'ADMIN' ? 'Administrador' : 'Usuario'}</td>
                  <td>{formatearFecha(usuario.fechaRegistro)}</td>
                  <td>{usuario.ultimoAcceso ? formatearFecha(usuario.ultimoAcceso) : '—'}</td>
                  <td>
                    <Badge bg={usuario.activo ? 'success' : 'secondary'}>
                      {usuario.activo ? 'Activo' : 'Suspendido'}
                    </Badge>
                  </td>
                  <td className="text-end">
                    {usuario.usuarioId === yo.usuarioId ? (
                      <span className="small text-muted">Su cuenta</span>
                    ) : (
                      <Button
                        size="sm"
                        variant={usuario.activo ? 'outline-danger' : 'outline-success'}
                        onClick={() => alternarEstado(usuario)}
                      >
                        {usuario.activo ? 'Suspender' : 'Activar'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {datos && (
        <Paginacion
          pagina={pagina}
          tamano={datos.tamano}
          total={datos.total}
          onCambio={setPagina}
        />
      )}
    </>
  )
}
