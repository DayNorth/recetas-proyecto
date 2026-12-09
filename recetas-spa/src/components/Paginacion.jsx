// Anterior · 1 2 3 … 8 · Siguiente (diseño Stitch). No se muestra si cabe todo en una página.
export default function Paginacion({ pagina, tamano, total, onCambio }) {
  const paginas = Math.max(1, Math.ceil(total / tamano))
  if (paginas <= 1) return null

  // Primera, última y las vecinas de la actual; el resto se resume con "…".
  const numeros = [...new Set([1, pagina - 1, pagina, pagina + 1, paginas])].filter((n) => n >= 1 && n <= paginas).sort((a, b) => a - b)
  const items = numeros.flatMap((n, i) => (i > 0 && n - numeros[i - 1] > 1 ? ['…', n] : [n]))

  return (
    <nav aria-label="Paginación del catálogo" className="paginacion d-flex justify-content-center align-items-center gap-2 mt-5">
      <button type="button" className="paginacion-boton px-3" disabled={pagina <= 1} onClick={() => onCambio(pagina - 1)}>
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />Anterior
      </button>
      {items.map((n, i) => n === '…'
        ? <span key={`e${i}`} className="text-muted px-1" aria-hidden="true">…</span>
        : (
          <button key={n} type="button" className={`paginacion-boton ${n === pagina ? 'activa' : ''}`}
            aria-current={n === pagina ? 'page' : undefined} aria-label={`Página ${n}`} onClick={() => onCambio(n)}>
            {n}
          </button>
        ))}
      <button type="button" className="paginacion-boton px-3" disabled={pagina >= paginas} onClick={() => onCambio(pagina + 1)}>
        Siguiente<i className="bi bi-arrow-right ms-1" aria-hidden="true" />
      </button>
    </nav>
  )
}
