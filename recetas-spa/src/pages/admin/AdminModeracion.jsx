import { useState } from 'react'
import { Badge, Button, Form, Modal, Nav, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import api from '../../api/api.js'
import { useAvisos } from '../../components/Avisos.jsx'
import Campo, { errorDe } from '../../components/Campo.jsx'
import Cargando, { ErrorCarga } from '../../components/Cargando.jsx'
import ModalMotivo from '../../components/moderacion/ModalMotivo.jsx'
import { textoDelMotivo } from '../../components/moderacion/motivos.js'
import Paginacion from '../../components/Paginacion.jsx'
import { useCarga } from '../../hooks/useCarga.js'
import { formatearFechaHora } from '../../utils/formato.js'

const PESTANAS = [
  { valor: 'PENDIENTE', texto: 'Pendientes' },
  { valor: 'MODERADO', texto: 'Denuncias aceptadas' },
  { valor: 'MANTENIDO', texto: 'Denuncias rechazadas' },
  { valor: 'HISTORIAL', texto: 'Historial' },
]

const TIPOS = { RECETA: 'Receta', COMENTARIO: 'Comentario', RESPUESTA: 'Respuesta' }

export default function AdminModeracion() {
  const [pestana, setPestana] = useState('PENDIENTE')

  return (
    <>
      <h1 className="h3 mb-3">Moderación</h1>
      <Nav variant="tabs" className="mb-3" activeKey={pestana} onSelect={setPestana}>
        {PESTANAS.map((p) => (
          <Nav.Item key={p.valor}>
            <Nav.Link eventKey={p.valor}>{p.texto}</Nav.Link>
          </Nav.Item>
        ))}
      </Nav>
      {pestana === 'HISTORIAL' ? <Historial /> : <Denuncias key={pestana} estado={pestana} />}
    </>
  )
}

function Denuncias({ estado }) {
  const [pagina, setPagina] = useState(1)
  const [denunciaAbierta, setDenunciaAbierta] = useState(null)
  const { datos, cargando, error, recargar } = useCarga('/moderacion/reportes', {
    estado,
    pagina,
    tamano: 20,
  })

  function denunciaResuelta() {
    setDenunciaAbierta(null)
    setPagina(1)
    recargar()
  }

  return (
    <>
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">No hay denuncias aquí.</p>}

      {datos?.items.length > 0 && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Contenido</th>
                <th>Motivo</th>
                <th>Reportado por</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {datos.items.map((denuncia) => (
                <tr key={denuncia.reporteContenidoId}>
                  <td className="text-nowrap">{formatearFechaHora(denuncia.fecha)}</td>
                  <td>{TIPOS[denuncia.tipoContenido]}</td>
                  <td className="text-break">{denuncia.contenido}</td>
                  <td>{textoDelMotivo(denuncia.motivo)}</td>
                  <td>{denuncia.reportadoPor}</td>
                  <td className="text-end">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      onClick={() => setDenunciaAbierta(denuncia.reporteContenidoId)}
                    >
                      {estado === 'PENDIENTE' ? 'Revisar' : 'Ver'}
                    </Button>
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

      {denunciaAbierta && (
        <DetalleDenuncia
          id={denunciaAbierta}
          onCerrar={() => setDenunciaAbierta(null)}
          onResuelta={denunciaResuelta}
        />
      )}
    </>
  )
}

function DetalleDenuncia({ id, onCerrar, onResuelta }) {
  const avisar = useAvisos()
  const { datos: denuncia, error: errorCarga } = useCarga(`/moderacion/reportes/${id}`)
  const [resolucion, setResolucion] = useState('')
  const [error, setError] = useState(null)

  async function resolver(decision) {
    try {
      await api.put(`/moderacion/reportes/${id}/resolver`, {
        decision,
        resolucion: resolucion.trim(),
      })
      avisar(
        decision === 'MODERAR'
          ? 'Denuncia aceptada: se retiró el contenido.'
          : 'Denuncia rechazada.',
      )
      onResuelta()
    } catch (err) {
      setError(err)
    }
  }

  const contenido = denuncia?.receta ?? denuncia?.comentario ?? denuncia?.respuesta
  const pendiente = denuncia?.estado === 'PENDIENTE'

  return (
    <Modal show onHide={onCerrar} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title className="h5">Denuncia #{id}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {errorCarga && <ErrorCarga error={errorCarga} />}
        {!denuncia && !errorCarga && <Cargando />}

        {denuncia && (
          <>
            <p className="mb-1">
              <strong>{textoDelMotivo(denuncia.motivo)}</strong> · {denuncia.reportadoPor.nombre} ·{' '}
              {formatearFechaHora(denuncia.fecha)}
            </p>
            <p>{denuncia.descripcion ?? 'Sin detalle.'}</p>

            <div className="border rounded p-3 mb-3">
              <div className="small text-muted mb-1">
                {TIPOS[denuncia.tipoContenido]} de {contenido.autor.nombre}
              </div>
              <p className="mb-2 text-break">
                {denuncia.receta ? denuncia.receta.titulo : contenido.texto}
              </p>
              <Link to={`/recetas/${contenido.recetaId}`}>Ver la receta</Link>
            </div>

            {pendiente ? (
              <Campo
                id="resolucion"
                etiqueta="Resolución"
                error={errorDe(error, 'resolucion')}
                ayuda="Mínimo 10 caracteres."
              >
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={resolucion}
                  onChange={(e) => setResolucion(e.target.value)}
                />
              </Campo>
            ) : (
              <p className="mb-0">
                <strong>Resolución:</strong> {denuncia.resolucion} ({denuncia.atendidoPor})
              </p>
            )}
          </>
        )}
      </Modal.Body>

      {pendiente && (
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button variant="success" onClick={() => resolver('MANTENER')}>
            Rechazar denuncia
          </Button>
          <Button variant="danger" onClick={() => resolver('MODERAR')}>
            Aceptar y retirar contenido
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

function Historial() {
  const avisar = useAvisos()
  const [pagina, setPagina] = useState(1)
  const [restaurando, setRestaurando] = useState(null)
  const { datos, cargando, error, recargar } = useCarga('/moderacion/historial', {
    pagina,
    tamano: 20,
  })

  // El historial viene del más reciente al más antiguo: solo la última acción de un contenido se revierte.
  function esLaUltima(accion) {
    const primera = datos.items.find(
      (otra) =>
        otra.recetaId === accion.recetaId &&
        otra.comentarioId === accion.comentarioId &&
        otra.respuestaId === accion.respuestaId,
    )
    return primera === accion
  }

  async function restaurar(motivo) {
    let ruta = `respuestas/${restaurando.respuestaId}`
    if (restaurando.recetaId) ruta = `recetas/${restaurando.recetaId}`
    if (restaurando.comentarioId) ruta = `comentarios/${restaurando.comentarioId}`

    await api.post(`/moderacion/${ruta}/restaurar`, { motivo })
    avisar('Contenido restaurado.')
    setRestaurando(null)
    recargar()
  }

  return (
    <>
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && (
        <p className="text-muted">Aún no hay acciones de moderación.</p>
      )}

      {datos?.items.length > 0 && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Acción</th>
                <th>Contenido</th>
                <th>Motivo</th>
                <th>Administrador</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {datos.items.map((accion) => (
                <tr key={accion.moderacionId}>
                  <td className="text-nowrap">{formatearFechaHora(accion.fecha)}</td>
                  <td>
                    <Badge bg={accion.accion === 'RETIRAR' ? 'danger' : 'success'}>
                      {accion.accion === 'RETIRAR' ? 'Retirado' : 'Restaurado'}
                    </Badge>
                  </td>
                  <td>
                    {accion.recetaId && (
                      <Link to={`/recetas/${accion.recetaId}`}>{accion.recetaTitulo}</Link>
                    )}
                    {accion.comentarioId && `Comentario #${accion.comentarioId}`}
                    {accion.respuestaId && `Respuesta #${accion.respuestaId}`}
                  </td>
                  <td className="text-break">{accion.motivo}</td>
                  <td>{accion.admin}</td>
                  <td className="text-end">
                    {accion.accion === 'RETIRAR' && esLaUltima(accion) && (
                      <Button
                        size="sm"
                        variant="outline-success"
                        onClick={() => setRestaurando(accion)}
                      >
                        Restaurar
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

      <ModalMotivo
        abierto={restaurando !== null}
        titulo="Restaurar contenido"
        textoBoton="Restaurar"
        variante="success"
        onCerrar={() => setRestaurando(null)}
        onConfirmar={restaurar}
      >
        El contenido volverá a ser visible para todos.
      </ModalMotivo>
    </>
  )
}
