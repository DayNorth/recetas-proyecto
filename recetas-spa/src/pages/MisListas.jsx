import { useState } from 'react'
import { Badge, Button, Col, ListGroup, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { useAvisos } from '../components/Avisos.jsx'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import { useCarga } from '../hooks/useCarga.js'

const fmt = (n) => Number(n).toLocaleString('es-CR', { maximumFractionDigits: 2 })

// Listas de compras: se crean con "Agregar a lista" en el detalle de una receta.
export default function MisListas() {
  const { datos, error, cargando, recargar } = useCarga(() => api.get('/api/listas?tamano=50'), 'listas')
  const [abierta, setAbierta] = useState(null)

  return (
    <>
      <h1 className="h3 mb-1">Mis listas de compras</h1>
      <p className="text-muted mb-4">Use «Agregar a lista» en una receta para llevar sus ingredientes al súper.</p>
      {cargando && !datos && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && (
        <div className="text-center py-5">
          <div className="display-5 mb-2" aria-hidden="true">🛒</div>
          <p className="text-muted">Aún no tiene listas.</p>
          <Button as={Link} to="/">Explorar recetas</Button>
        </div>
      )}
      {datos?.items.length > 0 && (
        <Row className="g-4">
          <Col lg={4}>
            <ListGroup>
              {datos.items.map((l) => (
                <ListGroup.Item key={l.listaId} action active={abierta === l.listaId} onClick={() => setAbierta(l.listaId)}
                  className="d-flex justify-content-between align-items-center gap-2">
                  <span className="text-truncate">{l.nombre}</span>
                  <Badge bg={l.estado === 'COMPLETADA' ? 'success' : 'light'} text={l.estado === 'COMPLETADA' ? undefined : 'dark'} pill>
                    {l.comprados}/{l.totalItems}
                  </Badge>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Col>
          <Col lg={8}>
            {abierta
              ? <DetalleLista key={abierta} listaId={abierta} onCambio={recargar} onBorrada={() => { setAbierta(null); recargar() }} />
              : <p className="text-muted">Elija una lista para ver sus ingredientes.</p>}
          </Col>
        </Row>
      )}
    </>
  )
}

function DetalleLista({ listaId, onCambio, onBorrada }) {
  const avisar = useAvisos()
  const { datos, error, cargando, recargar } = useCarga(() => api.get(`/api/listas/${listaId}`), `lista-${listaId}`)

  const marcar = async (item) => {
    try {
      await api.patch(`/api/listas/${listaId}/items/${item.itemId}`, { comprado: !item.comprado })
      recargar(); onCambio()
    } catch (e) { avisar(e.message, 'danger') }
  }
  const borrar = async () => {
    if (!window.confirm('¿Borrar esta lista?')) return
    try { await api.del(`/api/listas/${listaId}`); avisar('Lista borrada.'); onBorrada() } catch (e) { avisar(e.message, 'danger') }
  }

  if (cargando && !datos) return <Cargando />
  if (error) return <ErrorCarga error={error} />
  return (
    <div className="card p-4">
      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
        <h2 className="h4 mb-0">{datos.nombre}</h2>
        <Button size="sm" variant="outline-danger" onClick={borrar}>Borrar lista</Button>
      </div>
      {datos.items.map((i) => (
        <label key={i.itemId} className="d-flex gap-3 align-items-center py-2 border-bottom" style={{ cursor: 'pointer' }}>
          <input type="checkbox" className="form-check-input m-0" checked={i.comprado} onChange={() => marcar(i)} />
          <span className={i.comprado ? 'text-decoration-line-through text-muted' : ''}>
            <strong className="text-success">{fmt(i.cantidad)} {i.unidad}</strong> {i.ingrediente}
          </span>
          {i.recetaOrigenId && <Link to={`/recetas/${i.recetaOrigenId}`} className="ms-auto small text-truncate">{i.recetaOrigen}</Link>}
        </label>
      ))}
    </div>
  )
}
