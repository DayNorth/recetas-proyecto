import { useState } from 'react'
import { Badge, Button, Form } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import Paginacion from '../components/Paginacion.jsx'
import TarjetaReceta from '../components/TarjetaReceta.jsx'
import { useCarga } from '../hooks/useCarga.js'

const COLOR_ESTADO = {
  PUBLICADA: 'success',
  INACTIVA: 'secondary',
  MODERADA: 'danger',
}

export default function MisRecetas() {
  const [estado, setEstado] = useState('')
  const [pagina, setPagina] = useState(1)
  const { datos, cargando, error } = useCarga('/recetas/mias', {
    estado: estado || undefined,
    pagina,
    tamano: 12,
  })

  function cambiarEstado(evento) {
    setEstado(evento.target.value)
    setPagina(1)
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Mis recetas</h1>
        <div className="d-flex gap-2">
          <Form.Select aria-label="Estado" value={estado} onChange={cambiarEstado}>
            <option value="">Todas</option>
            <option value="PUBLICADA">Publicadas</option>
            <option value="INACTIVA">Inactivas</option>
            <option value="MODERADA">Moderadas</option>
          </Form.Select>
          <Button as={Link} to="/recetas/nueva" className="text-nowrap">
            Crear receta
          </Button>
        </div>
      </div>

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">No tiene recetas en este estado.</p>}

      <div className="rejilla-recetas">
        {datos?.items.map((receta) => (
          <div key={receta.recetaId} className="d-flex flex-column">
            <TarjetaReceta receta={receta} className="flex-grow-1" />
            <div className="d-flex justify-content-between align-items-center mt-1">
              <Badge bg={COLOR_ESTADO[receta.estado] ?? 'secondary'}>{receta.estado}</Badge>
              <Link to={`/recetas/${receta.recetaId}/editar`} className="small">
                Editar
              </Link>
            </div>
          </div>
        ))}
      </div>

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
