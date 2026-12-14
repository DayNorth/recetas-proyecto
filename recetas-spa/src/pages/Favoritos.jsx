import { Badge, Button, Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import api from '../api/api.js'
import { useAvisos } from '../components/Avisos.jsx'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import { useCarga } from '../hooks/useCarga.js'
import { urlArchivo } from '../utils/archivos.js'

export default function Favoritos() {
  const avisar = useAvisos()
  const { datos, cargando, error, recargar } = useCarga('/favoritos', { tamano: 50 })
  const favoritos = datos?.items

  async function quitar(receta) {
    try {
      await api.delete(`/recetas/${receta.recetaId}/favorito`)
      recargar()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  return (
    <>
      <h1 className="h3 mb-3">Mis favoritos</h1>
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {favoritos?.length === 0 && (
        <p className="text-muted">
          Aún no tiene favoritos. Explore el <Link to="/">catálogo</Link>.
        </p>
      )}

      <div className="rejilla-recetas">
        {favoritos?.map((receta) => (
          <Card key={receta.recetaId} className={receta.disponible ? 'h-100' : 'h-100 opacity-50'}>
            {receta.portada ? (
              <Card.Img variant="top" src={urlArchivo(receta.portada)} alt="" className="portada" />
            ) : (
              <div className="portada portada-vacia">🍽️</div>
            )}
            <Card.Body className="d-flex flex-column">
              <Card.Title as="h3" className="h6">
                {receta.disponible ? (
                  <Link to={`/recetas/${receta.recetaId}`}>{receta.titulo}</Link>
                ) : (
                  receta.titulo
                )}
              </Card.Title>
              {receta.categoria && (
                <div className="mb-2">
                  <Badge bg="secondary">{receta.categoria}</Badge>
                </div>
              )}
              {!receta.disponible && (
                <p className="small text-muted mb-2">Ya no está disponible.</p>
              )}
              <Button
                size="sm"
                variant="outline-danger"
                className="mt-auto align-self-start"
                onClick={() => quitar(receta)}
              >
                Quitar de favoritos
              </Button>
            </Card.Body>
          </Card>
        ))}
      </div>
    </>
  )
}
