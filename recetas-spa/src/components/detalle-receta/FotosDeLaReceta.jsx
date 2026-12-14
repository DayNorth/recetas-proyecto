import { urlArchivo } from '../../utils/archivos.js'

function CreditoFoto({ imagen, autor }) {
  if (!imagen) return null
  if (imagen.ruta.startsWith('/images/')) {
    return (
      <a href="/images/recetas/CREDITOS.txt" target="_blank" rel="noreferrer">
        Foto: Wikimedia Commons
      </a>
    )
  }
  if (imagen.ruta.startsWith('http')) {
    return `Foto: ${new URL(imagen.ruta).hostname.replace('www.', '')}`
  }
  return `Foto por ${autor}`
}

export default function FotosDeLaReceta({
  receta,
  imagenes,
  imagenPrincipal,
  meGusta,
  onMeGusta,
  onSeleccionar,
}) {
  return (
    <>
      <div className="hero shadow-sm">
        {imagenPrincipal ? (
          <img src={urlArchivo(imagenPrincipal.ruta)} alt={receta.titulo} className="hero-img" />
        ) : (
          <div className="portada-vacia" aria-hidden="true">
            🍽️
          </div>
        )}

        {receta.esTendencia && (
          <span className="sello-foto badge rounded-pill px-3 py-2 fw-semibold shadow-sm">
            <i className="bi bi-fire me-1" aria-hidden="true" />
            Tendencia de la semana
          </span>
        )}

        <button
          type="button"
          className="boton-redondo no-imprimir"
          onClick={onMeGusta}
          aria-pressed={meGusta.activo}
          aria-label="Me gusta"
        >
          <i
            className={`bi ${meGusta.activo ? 'bi-heart-fill text-danger' : 'bi-heart'}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="d-flex justify-content-between align-items-center small text-muted mt-2 px-1">
        <span>
          <CreditoFoto imagen={imagenPrincipal} autor={receta.autor.nombre} />
        </span>
      </div>

      {imagenes.length > 1 && (
        <div className="d-flex gap-2 mt-2 overflow-auto pb-1 no-imprimir">
          {imagenes.map((imagen) => (
            <button
              key={imagen.multimediaId}
              type="button"
              className="border-0 bg-transparent p-0"
              onClick={() => onSeleccionar(imagen)}
              aria-label="Ver imagen"
            >
              <img
                src={urlArchivo(imagen.ruta)}
                alt={imagen.descripcion ?? ''}
                className={`rounded miniatura ${imagenPrincipal === imagen ? 'activa' : ''}`}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </>
  )
}
