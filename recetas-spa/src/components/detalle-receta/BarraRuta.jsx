import { Link } from 'react-router-dom'

export default function BarraRuta({ receta, verificada }) {
  return (
    <div className="barra-ruta py-2 no-imprimir">
      <div className="container small d-flex flex-wrap justify-content-between align-items-center gap-2">
        <nav aria-label="Ruta">
          <Link to="/" className="text-decoration-none text-muted">
            Catálogo
          </Link>
          <span className="text-muted mx-2">/</span>
          <span className="text-muted">{receta.categoria}</span>
          <span className="text-muted mx-2">/</span>
          <strong aria-current="page">{receta.titulo}</strong>
        </nav>
        <span className="text-muted d-none d-sm-inline">
          {verificada && (
            <>
              <i className="bi bi-patch-check-fill text-success me-1" aria-hidden="true" />
              Receta verificada
              <span className="mx-2">·</span>
            </>
          )}
          Receta #{receta.recetaId}
        </span>
      </div>
    </div>
  )
}
