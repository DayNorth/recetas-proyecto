import { useState } from 'react'
import { Badge, Button, Col, ListGroup, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import api from '../api/api.js'
import { useAvisos } from '../components/Avisos.jsx'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import { useCarga } from '../hooks/useCarga.js'
import { formatearNumero } from '../utils/formato.js'

// Listas de compras. Se crean con el botón "Agregar a lista" de una receta.
export default function MisListas() {
  const { datos, cargando, error, recargar } = useCarga('/listas', { tamano: 50 })
  const [listaAbierta, setListaAbierta] = useState(null)

  function listaBorrada() {
    setListaAbierta(null)
    recargar()
  }

  return (
    <>
      <h1 className="h3 mb-1">Mis listas de compras</h1>
      <p className="text-muted mb-4">
        Use «Agregar a lista» en una receta para llevar sus ingredientes al súper.
      </p>
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">Aún no tiene listas.</p>}

      {datos?.items.length > 0 && (
        <Row className="g-4">
          <Col lg={4}>
            <ListGroup>
              {datos.items.map((lista) => (
                <ListGroup.Item
                  key={lista.listaId}
                  action
                  active={listaAbierta === lista.listaId}
                  onClick={() => setListaAbierta(lista.listaId)}
                  className="d-flex justify-content-between align-items-center"
                >
                  <span className="text-truncate">{lista.nombre}</span>
                  <Badge bg="light" text="dark" pill>
                    {lista.comprados}/{lista.totalItems}
                  </Badge>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Col>
          <Col lg={8}>
            {listaAbierta ? (
              <DetalleLista
                key={listaAbierta}
                listaId={listaAbierta}
                onCambio={recargar}
                onBorrada={listaBorrada}
              />
            ) : (
              <p className="text-muted">Elija una lista para ver sus ingredientes.</p>
            )}
          </Col>
        </Row>
      )}
    </>
  )
}

function DetalleLista({ listaId, onCambio, onBorrada }) {
  const avisar = useAvisos()
  const { datos: lista, error, recargar } = useCarga(`/listas/${listaId}`)

  async function marcar(item) {
    try {
      await api.patch(`/listas/${listaId}/items/${item.itemId}`, { comprado: !item.comprado })
      recargar()
      onCambio()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  async function borrar() {
    if (!window.confirm('¿Borrar esta lista?')) return
    try {
      await api.delete(`/listas/${listaId}`)
      avisar('Lista borrada.')
      onBorrada()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  if (error) return <ErrorCarga error={error} />
  if (!lista) return <Cargando />

  return (
    <div className="card p-4">
      <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
        <h2 className="h4 mb-0">{lista.nombre}</h2>
        <Button size="sm" variant="outline-danger" onClick={borrar}>
          Borrar lista
        </Button>
      </div>
      {lista.items.map((item) => (
        <label
          key={item.itemId}
          className="item-lista d-flex gap-3 align-items-center py-2 border-bottom"
        >
          <input
            type="checkbox"
            className="form-check-input m-0"
            checked={item.comprado}
            onChange={() => marcar(item)}
          />
          <span className={item.comprado ? 'text-decoration-line-through text-muted' : ''}>
            <strong className="text-success">
              {formatearNumero(item.cantidad)} {item.unidad}
            </strong>{' '}
            {item.ingrediente}
          </span>
          {item.recetaOrigenId && (
            <Link to={`/recetas/${item.recetaOrigenId}`} className="ms-auto small">
              {item.recetaOrigen}
            </Link>
          )}
        </label>
      ))}
    </div>
  )
}
