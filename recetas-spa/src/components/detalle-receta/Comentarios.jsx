import { useState } from 'react'
import { Button, Form } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useCarga } from '../../hooks/useCarga.js'
import Cargando, { ErrorCarga } from '../Cargando.jsx'
import Comentario from './Comentario.jsx'
import FormularioOpinion from './FormularioOpinion.jsx'

export default function Comentarios({ receta, esAutor }) {
  const { usuario } = useAuth()
  const [pagina, setPagina] = useState(1)
  const [orden, setOrden] = useState('recientes')
  const { datos, cargando, error, recargar } = useCarga(`/recetas/${receta.recetaId}/comentarios`, {
    pagina,
    tamano: 10,
    orden,
  })

  function cambiarOrden(evento) {
    setOrden(evento.target.value)
    setPagina(1)
  }

  const hayMasPaginas = datos && pagina * datos.tamano < datos.total

  return (
    <section className="mt-5" id="comentarios">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h3 mb-0">Comentarios {datos && `(${datos.total})`}</h2>
        <Form.Select size="sm" className="w-auto no-imprimir" value={orden} onChange={cambiarOrden}>
          <option value="recientes">Más recientes</option>
          <option value="utiles">Más útiles</option>
          <option value="calificacion">Mejor calificación</option>
        </Form.Select>
      </div>

      {!usuario && (
        <p className="small text-muted">
          <Link to="/login">Inicie sesión</Link> para calificar o comentar.
        </p>
      )}
      {usuario && esAutor && (
        <p className="small text-muted">No puede calificar su propia receta.</p>
      )}
      {usuario && !esAutor && <FormularioOpinion receta={receta} onGuardada={recargar} />}

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">Aún no hay comentarios.</p>}

      <div className="d-grid gap-3">
        {datos?.items.map((comentario) => (
          <Comentario key={comentario.comentarioId} comentario={comentario} onCambio={recargar} />
        ))}
      </div>

      {datos && datos.total > datos.tamano && (
        <div className="mt-3 d-flex gap-2 no-imprimir">
          <Button
            size="sm"
            variant="outline-secondary"
            disabled={pagina === 1}
            onClick={() => setPagina(pagina - 1)}
          >
            Anterior
          </Button>
          <Button
            size="sm"
            variant="outline-secondary"
            disabled={!hayMasPaginas}
            onClick={() => setPagina(pagina + 1)}
          >
            Siguiente
          </Button>
        </div>
      )}
    </section>
  )
}
