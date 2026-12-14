import { useState } from 'react'
import { Badge, Card } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import api from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { urlArchivo } from '../utils/archivos.js'
import { useAvisos } from './Avisos.jsx'

const CLASE_DIFICULTAD = {
  fácil: 'dificultad-facil',
  intermedio: 'dificultad-media',
  difícil: 'dificultad-dificil',
}

export default function TarjetaReceta({ receta, enlace, className = 'h-100' }) {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const [favorito, setFavorito] = useState(receta.favorito ?? false)
  const [fotoRota, setFotoRota] = useState(false)

  const urlReceta = enlace ?? `/recetas/${receta.recetaId}`
  const portada = fotoRota ? null : urlArchivo(receta.portada)
  const claseDificultad = CLASE_DIFICULTAD[receta.dificultad?.toLowerCase()] ?? 'dificultad-media'

  async function alternarFavorito() {
    if (!usuario) {
      avisar('Inicie sesión para guardar recetas en favoritos.', 'warning')
      return
    }
    try {
      if (favorito) {
        await api.delete(`/recetas/${receta.recetaId}/favorito`)
      } else {
        await api.put(`/recetas/${receta.recetaId}/favorito`)
      }
      setFavorito(!favorito)
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  return (
    <Card className={`${className} tarjeta-receta rounded-3 overflow-hidden`}>
      <div className="tarjeta-portada position-relative ratio ratio-4x3 overflow-hidden">
        {portada ? (
          <Card.Img
            src={portada}
            alt={receta.titulo}
            loading="lazy"
            onError={() => setFotoRota(true)}
            className="w-100 h-100 object-fit-cover rounded-0"
          />
        ) : (
          <div className="portada-vacia w-100 h-100" aria-hidden="true">
            🍽️
          </div>
        )}
        <div className="tarjeta-acciones">
          <button
            type="button"
            className={`tarjeta-favorito ${favorito ? 'activo' : ''}`}
            onClick={alternarFavorito}
            aria-pressed={favorito}
            aria-label={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          >
            <i className={`bi ${favorito ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <Card.Body className="d-flex flex-column p-3">
        <div className="d-flex flex-wrap gap-2 mb-2">
          {receta.categoria && (
            <Badge bg="" pill className="pastilla-categoria fw-semibold">
              {receta.categoria}
            </Badge>
          )}
          {receta.dificultad && (
            <Badge bg="" pill className={`fw-semibold ${claseDificultad}`}>
              {receta.dificultad}
            </Badge>
          )}
        </div>

        <Card.Title as="h3" className="fs-5 mb-0 text-truncate">
          <Link to={urlReceta} className="stretched-link text-decoration-none text-reset">
            {receta.titulo}
          </Link>
        </Card.Title>

        <div className="d-flex justify-content-between small text-muted mt-3">
          <span className="text-nowrap">
            <i className="bi bi-clock me-1" aria-hidden="true" />
            {receta.tiempoPrepMin ?? 0} min
          </span>
          <span className="text-nowrap">
            <i className="bi bi-heart-fill text-danger me-1" aria-hidden="true" />
            {receta.meGusta ?? 0}
            <span className="visually-hidden"> me gusta</span>
          </span>
        </div>

        <hr className="tarjeta-separador my-3" />

        <div className="d-flex justify-content-between align-items-center mt-auto small">
          <span className="text-nowrap">
            <i className="bi bi-star-fill texto-estrella me-1" aria-hidden="true" />
            <strong>{Number(receta.calificacionPromedio ?? 0).toFixed(1)}</strong>
            <span className="text-muted ms-1">({receta.totalCalificaciones ?? 0})</span>
          </span>
          <span className="tarjeta-ver text-success fw-semibold text-nowrap" aria-hidden="true">
            Ver receta <i className="bi bi-chevron-right" />
          </span>
        </div>
      </Card.Body>
    </Card>
  )
}
