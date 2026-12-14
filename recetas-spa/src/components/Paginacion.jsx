// No se muestra si todo cabe en una página.
export default function Paginacion({ pagina, tamano, total, onCambio }) {
  const totalPaginas = Math.ceil(total / tamano)
  if (totalPaginas <= 1) return null

  const numeros = []
  for (let n = 1; n <= totalPaginas; n++) {
    numeros.push(n)
  }

  return (
    <nav
      aria-label="Paginación"
      className="paginacion d-flex flex-wrap justify-content-center align-items-center gap-2 mt-5"
    >
      <button
        type="button"
        className="paginacion-boton px-3"
        disabled={pagina <= 1}
        onClick={() => onCambio(pagina - 1)}
      >
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />
        Anterior
      </button>

      {numeros.map((n) => (
        <button
          key={n}
          type="button"
          className={`paginacion-boton ${n === pagina ? 'activa' : ''}`}
          aria-current={n === pagina ? 'page' : undefined}
          aria-label={`Página ${n}`}
          onClick={() => onCambio(n)}
        >
          {n}
        </button>
      ))}

      <button
        type="button"
        className="paginacion-boton px-3"
        disabled={pagina >= totalPaginas}
        onClick={() => onCambio(pagina + 1)}
      >
        Siguiente
        <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
      </button>
    </nav>
  )
}
