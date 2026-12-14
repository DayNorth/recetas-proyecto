import { Badge, Button } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext.jsx'
import { formatearFechaCorta } from '../../utils/formato.js'
import ReportarContenido from '../moderacion/ReportarContenido.jsx'
import AgregarALista from './AgregarALista.jsx'
import BotonVerificar from './BotonVerificar.jsx'
import Compartir from './Compartir.jsx'
import ModerarReceta from './ModerarReceta.jsx'

export default function ResumenReceta({
  receta,
  porciones,
  esAutor,
  meGusta,
  favorito,
  verificada,
  onMeGusta,
  onFavorito,
  onVerificada,
}) {
  const { esAdmin } = useAuth()
  const publicada = receta.estado === 'PUBLICADA'
  const datos = [
    ['bi-clock', 'Preparación', `${receta.tiempoPrepMin} min`],
    ['bi-people', 'Porciones', `${porciones}`],
    ['bi-bar-chart', 'Dificultad', receta.dificultad],
  ]

  return (
    <>
      <div className="d-flex flex-wrap gap-2">
        <Badge bg="" pill className="pastilla-categoria-detalle px-3 py-2 fw-semibold">
          {receta.categoria}
        </Badge>
        <Badge bg="" pill className="pastilla-neutra px-3 py-2 fw-semibold">
          <i className="bi bi-bar-chart me-1" aria-hidden="true" />
          {receta.dificultad}
        </Badge>
        {receta.etiquetas?.map((etiqueta) => (
          <Badge key={etiqueta} bg="" pill className="etiqueta px-3 py-2 fw-semibold">
            {etiqueta}
          </Badge>
        ))}
        {!publicada && (
          <Badge bg="warning" text="dark" pill className="px-3 py-2">
            {receta.estado}
          </Badge>
        )}
      </div>

      <h1 className="display-5 mb-0">{receta.titulo}</h1>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-3">
          <div className="avatar" aria-hidden="true">
            {receta.autor.nombre.charAt(0).toUpperCase()}
          </div>
          <div className="lh-sm">
            <strong className="d-block">por {receta.autor.nombre}</strong>
            <span className="small text-muted">
              Publicada {formatearFechaCorta(receta.fechaCreacion)}
            </span>
          </div>
        </div>
        <div className="pastilla">
          <i className="bi bi-star-fill texto-estrella" aria-hidden="true" />
          <strong>{Number(receta.calificacionPromedio ?? 0).toFixed(1)}</strong>
          <span className="small text-muted">({receta.totalCalificaciones ?? 0})</span>
          <a
            href="#comentarios"
            className="small fw-semibold text-decoration-none ms-1 no-imprimir"
          >
            Calificar
          </a>
        </div>
      </div>

      {receta.descripcion && (
        <p className="detalle-descripcion text-secondary mb-0">{receta.descripcion}</p>
      )}

      <div className="datos">
        {datos.map(([icono, etiqueta, valor]) => (
          <div className="dato" key={etiqueta}>
            <i className={`bi ${icono}`} aria-hidden="true" />
            <span className="dato-label">{etiqueta}</span>
            <strong>{valor}</strong>
          </div>
        ))}
      </div>

      <div className="d-flex flex-wrap align-items-center gap-2 no-imprimir">
        <Button
          variant="light"
          className="border shadow-sm"
          onClick={onMeGusta}
          aria-pressed={meGusta.activo}
        >
          <i
            className={`bi ${meGusta.activo ? 'bi-heart-fill' : 'bi-heart'} text-danger me-2`}
            aria-hidden="true"
          />
          {meGusta.total}
          <span className="visually-hidden"> me gusta</span>
        </Button>
        <Button
          variant={favorito ? 'outline-success' : 'success'}
          className="boton-favorito flex-grow-1 shadow-sm"
          onClick={onFavorito}
          aria-pressed={favorito}
        >
          <i
            className={`bi ${favorito ? 'bi-bookmark-check-fill' : 'bi-bookmark'} me-2`}
            aria-hidden="true"
          />
          {favorito ? 'Guardada en favoritos' : 'Guardar en favoritos'}
        </Button>
        <AgregarALista receta={receta} porciones={porciones} />
        <Compartir recetaId={receta.recetaId} />
        {esAutor && (
          <Button
            as={Link}
            to={`/recetas/${receta.recetaId}/editar`}
            variant="light"
            className="border"
          >
            <i className="bi bi-pencil me-1" aria-hidden="true" />
            Editar
          </Button>
        )}
        {esAdmin && (
          <>
            <BotonVerificar
              recetaId={receta.recetaId}
              verificada={verificada}
              onCambio={onVerificada}
            />
            <ModerarReceta receta={receta} />
          </>
        )}
        <Button
          className="boton-redondo"
          variant="light"
          onClick={() => window.print()}
          title="Imprimir receta"
          aria-label="Imprimir receta"
        >
          <i className="bi bi-printer" aria-hidden="true" />
        </Button>
      </div>

      <div className="d-flex flex-wrap justify-content-between gap-2 small text-muted px-1 no-imprimir">
        <span>
          {receta.fechaActualizacion
            ? `Última actualización: ${formatearFechaCorta(receta.fechaActualizacion)}`
            : 'Sin cambios desde que se publicó'}
        </span>
        {!esAutor && <ReportarContenido recetaId={receta.recetaId} />}
      </div>
    </>
  )
}
