import { useState } from 'react'
import { Alert, Badge, Button, Form, Modal, Nav, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { api, consulta } from '../../api/client.js'
import { useAvisos } from '../../components/Avisos.jsx'
import Campo, { errorDe } from '../../components/Campo.jsx'
import Cargando, { ErrorCarga } from '../../components/Cargando.jsx'
import { ModalMotivo, MOTIVOS } from '../../components/DetalleExtras.jsx'
import Paginacion from '../../components/Paginacion.jsx'
import { useCarga } from '../../hooks/useCarga.js'

const TAMANO = 20
const VISTAS = [['PENDIENTE', 'Pendientes'], ['MODERADO', 'Denuncias aceptadas'], ['MANTENIDO', 'Denuncias rechazadas'], ['HISTORIAL', 'Historial']]
const ESTADOS = { PENDIENTE: 'pendiente', MODERADO: 'aceptada', MANTENIDO: 'rechazada' }
const fechaHora = (f) => new Date(f).toLocaleString('es-CR', { dateStyle: 'short', timeStyle: 'short' })
const motivoDe = (m) => MOTIVOS.find(([v]) => v === m)?.[1] ?? m
const tipoDe = (t) => ({ RECETA: 'Receta', COMENTARIO: 'Comentario', RESPUESTA: 'Respuesta' })[t]

// RF-18, RF-19 y RF-20: denuncias de los usuarios e historial de lo que se retiró o restauró.
export default function AdminModeracion() {
  const [vista, setVista] = useState('PENDIENTE')
  return (
    <>
      <h1 className="h3 mb-3">Moderación</h1>
      <Nav variant="tabs" className="mb-3" activeKey={vista} onSelect={setVista}>
        {VISTAS.map(([v, t]) => <Nav.Item key={v}><Nav.Link as="button" type="button" eventKey={v}>{t}</Nav.Link></Nav.Item>)}
      </Nav>
      {vista === 'HISTORIAL' ? <Historial /> : <Denuncias key={vista} estado={vista} />}
    </>
  )
}

function Denuncias({ estado }) {
  const [pagina, setPagina] = useState(1)
  const [abierta, setAbierta] = useState(null)
  const url = `/api/moderacion/reportes${consulta({ estado, pagina, tamano: TAMANO })}`
  const { datos, error, cargando, recargar } = useCarga(() => api.get(url), url)
  // Al resolver, la página actual puede quedar vacía: se vuelve a la primera.
  const actualizar = () => { setAbierta(null); if (pagina === 1) recargar(); else setPagina(1) }

  return (
    <>
      {cargando && !datos && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">No hay denuncias aquí.</p>}
      {datos?.items.length > 0 && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead><tr><th>Fecha</th><th>Tipo</th><th>Contenido</th><th>Motivo</th><th>Reportado por</th><th><span className="visually-hidden">Acciones</span></th></tr></thead>
            <tbody>
              {datos.items.map((d) => (
                <tr key={d.reporteContenidoId}>
                  <td className="text-nowrap">{fechaHora(d.fecha)}</td>
                  <td>{tipoDe(d.tipoContenido)}</td>
                  <td className="text-break">{d.contenido}</td>
                  <td>{motivoDe(d.motivo)}</td>
                  <td>{d.reportadoPor}</td>
                  <td className="text-end"><Button size="sm" variant="outline-primary" onClick={() => setAbierta(d.reporteContenidoId)}>{estado === 'PENDIENTE' ? 'Revisar' : 'Ver'}</Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
      {datos && <Paginacion pagina={datos.pagina} tamano={datos.tamano} total={datos.total} onCambio={setPagina} />}
      {abierta && <DetalleDenuncia id={abierta} onCerrar={() => setAbierta(null)} onResuelta={actualizar} />}
    </>
  )
}

function DetalleDenuncia({ id, onCerrar, onResuelta }) {
  const avisar = useAvisos()
  const { datos: d, error: errorCarga } = useCarga(() => api.get(`/api/moderacion/reportes/${id}`), id)
  const [resolucion, setResolucion] = useState('')
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const corta = resolucion.trim().length < 10 // el API exige 10 caracteres

  const resolver = async (decision) => {
    setError(null)
    setEnviando(true)
    try {
      const r = await api.put(`/api/moderacion/reportes/${id}/resolver`, { decision, resolucion: resolucion.trim() })
      const otras = r.denunciasCerradasAdicionales
      avisar((decision === 'MODERAR' ? 'Denuncia aceptada: el contenido se retiró.' : 'Denuncia rechazada: el contenido sigue visible.') + (otras ? ` Denuncias cerradas además de esta: ${otras}.` : ''))
      onResuelta()
    } catch (e) { setError(e); setEnviando(false) }
  }

  const contenido = d?.receta ?? d?.comentario ?? d?.respuesta
  return (
    <Modal show onHide={onCerrar} size="lg" centered>
      <Modal.Header closeButton><Modal.Title as="h2" className="h5">Denuncia #{id}</Modal.Title></Modal.Header>
      <Modal.Body>
        {errorCarga && <ErrorCarga error={errorCarga} />}
        {!d && !errorCarga && <Cargando />}
        {d && (
          <>
            <p className="mb-1"><strong>{motivoDe(d.motivo)}</strong> · {d.reportadoPor.nombre} · {fechaHora(d.fecha)}</p>
            <p className="text-break">{d.descripcion ?? <span className="text-muted">Sin detalle.</span>}</p>
            <div className="border rounded p-3 mb-3">
              <div className="small text-muted mb-1">{tipoDe(d.tipoContenido)} de {contenido.autor.nombre}</div>
              {d.receta && <p className="mb-2 text-break"><strong>{d.receta.titulo}</strong>{d.receta.descripcion && <> — {d.receta.descripcion}</>}</p>}
              {!d.receta && <p className="mb-2 text-break">{contenido.texto ?? '(solo calificación)'}</p>}
              <Link to={`/recetas/${contenido.recetaId}`}>Ver {d.receta ? 'la receta' : `«${contenido.recetaTitulo}»`}</Link>
            </div>
            {d.otrasDenuncias.length > 0 && (
              <p className="small text-muted">Otras denuncias sobre este contenido: {d.otrasDenuncias.map((o) => `#${o.reporteContenidoId} ${motivoDe(o.motivo)} (${ESTADOS[o.estado]})`).join(', ')}.</p>
            )}
            {d.estado === 'PENDIENTE' ? (
              <>
                {error && !Object.keys(error.errores).length && <Alert variant="danger">{error.message}</Alert>}
                <Campo id="resolucion" etiqueta="Resolución" error={errorDe(error, 'resolucion')} ayuda="Mínimo 10 caracteres.">
                  <Form.Control as="textarea" rows={3} maxLength={500} value={resolucion} onChange={(e) => setResolucion(e.target.value)} />
                </Campo>
              </>
            ) : (
              <p className="mb-0 text-break"><strong>Resolución:</strong> {d.resolucion} <span className="text-muted">({d.atendidoPor}{d.fechaAtencion && `, ${fechaHora(d.fechaAtencion)}`})</span></p>
            )}
          </>
        )}
      </Modal.Body>
      {d?.estado === 'PENDIENTE' && (
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onCerrar}>Cancelar</Button>
          <Button variant="success" disabled={enviando || corta} onClick={() => resolver('MANTENER')}>Rechazar denuncia</Button>
          <Button variant="danger" disabled={enviando || corta} onClick={() => resolver('MODERAR')}>Aceptar y retirar contenido</Button>
        </Modal.Footer>
      )}
    </Modal>
  )
}

function Historial() {
  const avisar = useAvisos()
  const [pagina, setPagina] = useState(1)
  const [restaurando, setRestaurando] = useState(null)
  const url = `/api/moderacion/historial${consulta({ pagina, tamano: TAMANO })}`
  const { datos, error, cargando, recargar } = useCarga(() => api.get(url), url)

  // Viene del más reciente al más antiguo: solo la última acción sobre un contenido se puede revertir.
  const esLaUltima = (h) => datos.items.find((x) => x.recetaId === h.recetaId && x.comentarioId === h.comentarioId && x.respuestaId === h.respuestaId) === h
  const restaurar = async (motivo) => {
    const { recetaId, comentarioId, respuestaId } = restaurando
    const ruta = recetaId ? `recetas/${recetaId}` : comentarioId ? `comentarios/${comentarioId}` : `respuestas/${respuestaId}`
    await api.post(`/api/moderacion/${ruta}/restaurar`, { motivo })
    avisar('Contenido restaurado.')
    setRestaurando(null)
    recargar()
  }

  return (
    <>
      {cargando && !datos && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">Aún no hay acciones de moderación.</p>}
      {datos?.items.length > 0 && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead><tr><th>Fecha</th><th>Acción</th><th>Contenido</th><th>Motivo</th><th>Administrador</th><th><span className="visually-hidden">Acciones</span></th></tr></thead>
            <tbody>
              {datos.items.map((h) => (
                <tr key={h.moderacionId}>
                  <td className="text-nowrap">{fechaHora(h.fecha)}</td>
                  <td><Badge bg={h.accion === 'RETIRAR' ? 'danger' : 'success'}>{h.accion === 'RETIRAR' ? 'Retirado' : 'Restaurado'}</Badge></td>
                  <td>{h.recetaId ? <Link to={`/recetas/${h.recetaId}`}>{h.recetaTitulo}</Link> : h.comentarioId ? `Comentario #${h.comentarioId}` : `Respuesta #${h.respuestaId}`}</td>
                  <td className="text-break">{h.motivo}</td>
                  <td>{h.admin}</td>
                  <td className="text-end">{h.accion === 'RETIRAR' && esLaUltima(h) && <Button size="sm" variant="outline-success" onClick={() => setRestaurando(h)}>Restaurar</Button>}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
      {datos && <Paginacion pagina={datos.pagina} tamano={datos.tamano} total={datos.total} onCambio={setPagina} />}
      <ModalMotivo abierto={!!restaurando} titulo="Restaurar contenido" accion="Restaurar" variante="success"
        onCerrar={() => setRestaurando(null)} onEnviar={restaurar}>El contenido volverá a ser visible para todos.</ModalMotivo>
    </>
  )
}
