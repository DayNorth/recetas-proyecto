import { useEffect, useState } from 'react'
import { Button, Container, Form } from 'react-bootstrap'
import { useSearchParams } from 'react-router-dom'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import FiltrosCatalogo, { FILTROS_VACIOS } from '../components/FiltrosCatalogo.jsx'
import Paginacion from '../components/Paginacion.jsx'
import TarjetaReceta from '../components/TarjetaReceta.jsx'
import { useCarga } from '../hooks/useCarga.js'

const ORDENES = [
  { valor: '', texto: 'Más recientes' },
  { valor: 'calificacion', texto: 'Mejor calificadas' },
  { valor: 'populares', texto: 'Más populares' },
  { valor: 'tiempo', texto: 'Menor tiempo' },
]

const ICONOS_CATEGORIA = {
  desayuno: 'bi-cup-hot',
  postre: 'bi-cake2',
  sopa: 'bi-cup-hot-fill',
  carne: 'bi-fire',
  vegetariana: 'bi-flower1',
  bebida: 'bi-cup-straw',
  ensalada: 'bi-flower2',
  pescado: 'bi-water',
  arroz: 'bi-basket',
  pan: 'bi-basket2',
}

function iconoDeCategoria(nombre) {
  const nombreMinuscula = nombre.toLowerCase()
  for (const palabra in ICONOS_CATEGORIA) {
    if (nombreMinuscula.includes(palabra)) return ICONOS_CATEGORIA[palabra]
  }
  return 'bi-egg-fried'
}

export default function Catalogo() {
  // El texto buscado viaja en la URL (?q=...) porque también se busca desde la cabecera.
  const [parametrosUrl, setParametrosUrl] = useSearchParams()
  const busqueda = parametrosUrl.get('q') ?? ''

  const [texto, setTexto] = useState(busqueda)
  const [filtros, setFiltros] = useState(FILTROS_VACIOS)
  const [orden, setOrden] = useState('')
  const [pagina, setPagina] = useState(1)

  // Si se busca desde la cabecera, se actualiza el campo de búsqueda y se vuelve a la página 1.
  useEffect(() => {
    setTexto(busqueda)
    setPagina(1)
  }, [busqueda])

  const { datos: categorias } = useCarga('/categorias')
  const { datos, cargando, error } = useCarga('/recetas', {
    q: busqueda || undefined,
    categoriaId: filtros.categoriaId || undefined,
    dificultadId: filtros.dificultadId || undefined,
    tiempoMax: filtros.tiempoMax || undefined,
    conVideo: filtros.conVideo || undefined,
    ingredientes: filtros.ingredientes.map((ingrediente) => ingrediente.ingredienteId),
    orden: orden || undefined,
    registrar: busqueda && pagina === 1 ? true : undefined,
    pagina,
    tamano: 12,
  })

  function buscar(evento) {
    evento.preventDefault()
    setParametrosUrl(texto.trim() ? { q: texto.trim() } : {})
  }

  function aplicarFiltros(nuevosFiltros) {
    setFiltros(nuevosFiltros)
    setPagina(1)
  }

  function elegirCategoria(categoriaId) {
    aplicarFiltros({ ...filtros, categoriaId })
  }

  function limpiar() {
    setTexto('')
    setParametrosUrl({})
    aplicarFiltros(FILTROS_VACIOS)
  }

  const categoriaActiva = categorias?.find((c) => c.categoriaId === filtros.categoriaId)
  let titulo = 'Todas las recetas'
  if (categoriaActiva) titulo = categoriaActiva.nombre
  if (busqueda) titulo = `Resultados para «${busqueda}»`

  return (
    <div className="catalogo-page">
      <section className="catalogo-hero text-center text-white">
        <div className="catalogo-hero-fondo" aria-hidden="true" />
        <Container className="position-relative">
          <span className="catalogo-hero-sello">
            <i className="bi bi-fork-knife me-2" aria-hidden="true" />
            Recetas de la comunidad
          </span>
          <h1 className="catalogo-hero-titulo mx-auto">
            Descubre, cocina y comparte
            <br />
            <em>recetas increíbles</em>
          </h1>
          <p className="catalogo-hero-lema mx-auto">
            Explora cientos de recetas, encuentra nuevas ideas y lleva la cocina a otro nivel.
          </p>
          <Form onSubmit={buscar} className="catalogo-buscador mx-auto" role="search">
            <i className="bi bi-search" aria-hidden="true" />
            <Form.Control
              type="search"
              placeholder="Buscar por nombre o descripción…"
              aria-label="Buscar recetas"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />
            <Button type="submit" variant="success" className="px-4 py-2">
              Buscar <i className="bi bi-arrow-right" aria-hidden="true" />
            </Button>
          </Form>
        </Container>
      </section>

      <section className="catalogo-categorias">
        <Container>
          <div className="catalogo-categorias-lista">
            <BotonCategoria
              nombre="Todas"
              icono="bi-grid"
              activa={filtros.categoriaId === ''}
              onClick={() => elegirCategoria('')}
            />
            {categorias?.map((categoria) => (
              <BotonCategoria
                key={categoria.categoriaId}
                nombre={categoria.nombre}
                icono={iconoDeCategoria(categoria.nombre)}
                activa={filtros.categoriaId === categoria.categoriaId}
                onClick={() => elegirCategoria(categoria.categoriaId)}
              />
            ))}
          </div>
        </Container>
      </section>

      <Container fluid className="catalogo-cuerpo px-0">
        <div className="catalogo-layout">
          <FiltrosCatalogo filtros={filtros} onAplicar={aplicarFiltros} onLimpiar={limpiar} />

          <div>
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
              <div>
                <h2 className="h2 mb-0">{titulo}</h2>
                {datos && (
                  <p className="text-muted small mb-0">{datos.total} recetas encontradas</p>
                )}
              </div>
              <Form.Select
                className="orden-select"
                aria-label="Ordenar por"
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
              >
                {ORDENES.map((o) => (
                  <option key={o.valor} value={o.valor}>
                    {o.texto}
                  </option>
                ))}
              </Form.Select>
            </div>

            {cargando && <Cargando />}
            {error && <ErrorCarga error={error} />}

            {datos?.items.length === 0 && (
              <div className="text-center card p-5">
                <h3 className="h4">No encontramos recetas</h3>
                <p className="text-muted">Pruebe con otros filtros o con otra búsqueda.</p>
                <div>
                  <Button variant="outline-success" onClick={limpiar}>
                    Limpiar filtros
                  </Button>
                </div>
              </div>
            )}

            <div className="rejilla-recetas">
              {datos?.items.map((receta) => (
                <TarjetaReceta
                  key={receta.recetaId}
                  receta={receta}
                  enlace={`/recetas/${receta.recetaId}${datos.busquedaId ? `?busquedaId=${datos.busquedaId}` : ''}`}
                />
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
          </div>
        </div>
      </Container>
    </div>
  )
}

function BotonCategoria({ nombre, icono, activa, onClick }) {
  return (
    <button
      type="button"
      className={`categoria-chip ${activa ? 'activa' : ''}`}
      aria-pressed={activa}
      onClick={onClick}
    >
      <span className="categoria-circulo">
        <i className={`bi ${icono}`} aria-hidden="true" />
      </span>
      <span className="categoria-nombre">{nombre}</span>
    </button>
  )
}
