import { useEffect, useState } from 'react'
import { Button, Container, Form } from 'react-bootstrap'
import { useSearchParams } from 'react-router-dom'
import { api, consulta } from '../api/client.js'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import InputIngrediente from '../components/InputIngrediente.jsx'
import Paginacion from '../components/Paginacion.jsx'
import TarjetaReceta from '../components/TarjetaReceta.jsx'
import { useCarga } from '../hooks/useCarga.js'

// Ícono de cada categoría según su nombre (las categorías las define el administrador).
const ICONOS = [
  ['desayuno', 'bi-cup-hot'], ['postre', 'bi-cake2'], ['sopa', 'bi-cup-hot-fill'], ['carne', 'bi-fire'],
  ['vegetarian', 'bi-flower1'], ['vegano', 'bi-flower1'], ['bebida', 'bi-cup-straw'], ['ensalada', 'bi-flower2'],
  ['pescado', 'bi-water'], ['mariscos', 'bi-water'], ['pasta', 'bi-egg-fried'], ['arroz', 'bi-basket'], ['pan', 'bi-basket2'],
]
const iconoDe = (nombre = '') => ICONOS.find(([clave]) => nombre.toLowerCase().includes(clave))?.[1] ?? 'bi-egg-fried'

const TIEMPOS = [[20, 'Menos de 20 min'], [35, 'Hasta 35 min'], [60, 'Hasta 60 min'], [120, 'Hasta 2 horas']]
const FILTROS_DEL_PANEL = ['dificultadId', 'tiempoMax', 'categoriaId', 'conVideo', 'ing']
const ORDENES = [['', 'Más recientes'], ['calificacion', 'Mejor calificadas'], ['populares', 'Más populares'], ['tiempo', 'Menor tiempo']]

// S-01 Catálogo y búsqueda (RC-01, CT-01, CT-02, CT-05). Los filtros viven en la URL: se puede compartir y volver atrás.
export default function Catalogo() {
  const [params, setParams] = useSearchParams()
  const [texto, setTexto] = useState(params.get('q') ?? '')
  const [ingrediente, setIngrediente] = useState('')

  // ingredientes elegidos: "id:nombre" en la URL para poder mostrar el chip sin otra consulta
  const elegidos = params.getAll('ing').map((x) => ({ id: Number(x.split(':')[0]), nombre: x.slice(x.indexOf(':') + 1) }))
  // El panel arma un borrador y lo aplica con "Aplicar filtros" (como el mockup); se resincroniza si cambia la URL.
  const leerBorrador = () => ({
    dificultadId: params.get('dificultadId') ?? '', tiempoMax: params.get('tiempoMax') ?? '',
    categoriaId: params.get('categoriaId') ?? '', conVideo: params.get('conVideo') === 'true', ing: elegidos,
  })
  const [borrador, setBorrador] = useState(leerBorrador)
  useEffect(() => setBorrador(leerBorrador()), [params.toString()]) // eslint-disable-line react-hooks/exhaustive-deps
  const cambiar = (cambios) => setBorrador((b) => ({ ...b, ...cambios }))
  const pagina = Number(params.get('pagina') ?? 1)
  const q = params.get('q')
  const categoriaId = params.get('categoriaId')
  useEffect(() => setTexto(q ?? ''), [q]) // la búsqueda de la cabecera también cambia "q"

  const url = `/api/recetas${consulta({
    q, categoriaId, dificultadId: params.get('dificultadId'), tiempoMax: params.get('tiempoMax'), orden: params.get('orden'),
    conVideo: params.get('conVideo') === 'true' ? true : undefined,
    ingredientes: elegidos.map((i) => i.id), registrar: q && pagina === 1 ? true : undefined, pagina, tamano: 12,
  })}`
  const categorias = useCarga(() => api.get('/api/categorias'), 'categorias')
  const dificultades = useCarga(() => api.get('/api/dificultades'), 'dificultades')
  const totalPublicadas = useCarga(() => api.get('/api/recetas?tamano=1'), 'total-recetas')
  const { datos, error, cargando } = useCarga(() => api.get(url), url)

  // Cambiar un filtro vuelve a la página 1
  const poner = (cambios) => {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(cambios)) v ? p.set(k, v) : p.delete(k)
    if (!('pagina' in cambios)) p.delete('pagina')
    setParams(p)
  }
  const aplicar = () => {
    const p = new URLSearchParams(params)
    FILTROS_DEL_PANEL.forEach((k) => p.delete(k))
    for (const k of ['dificultadId', 'tiempoMax', 'categoriaId']) if (borrador[k]) p.set(k, borrador[k])
    if (borrador.conVideo) p.set('conVideo', 'true')
    borrador.ing.forEach((e) => p.append('ing', `${e.id}:${e.nombre}`))
    p.delete('pagina')
    setParams(p)
  }
  const agregarIngrediente = (i) => {
    if (!borrador.ing.some((e) => e.id === i.ingredienteId)) cambiar({ ing: [...borrador.ing, { id: i.ingredienteId, nombre: i.nombre }] })
    setIngrediente('')
  }
  // Botón "+" o Enter: toma la coincidencia exacta o, si no hay, la primera sugerencia.
  const agregarEscrito = async () => {
    const t = ingrediente.trim()
    if (t.length < 2) return
    const r = await api.get(`/api/ingredientes${consulta({ q: t })}`).catch(() => [])
    const i = r.find((x) => x.nombre.toLowerCase() === t.toLowerCase()) ?? r[0]
    if (i) agregarIngrediente(i)
  }
  const buscar = (e) => { e.preventDefault(); poner({ q: texto.trim() }) }
  const limpiar = () => { setTexto(''); setIngrediente(''); setParams({}) }

  const categoriaActiva = categorias.datos?.find((c) => String(c.categoriaId) === categoriaId)
  const vegetariana = categorias.datos?.find((c) => c.nombre.toLowerCase().startsWith('vegetarian'))
  const titulo = q ? `Resultados para «${q}»` : categoriaActiva?.nombre ?? 'Todas las recetas'

  return (
    <div className="catalogo-page">
      {/* Hero a todo lo ancho */}
      <section className="catalogo-hero text-center text-white">
        <div className="catalogo-hero-fondo" aria-hidden="true" />
        <Container className="position-relative">
          <span className="catalogo-hero-sello"><i className="bi bi-fork-knife me-2" aria-hidden="true" />Recetas de la comunidad</span>
          <h1 className="catalogo-hero-titulo mx-auto">
            Descubre, cocina y comparte<br />
            <em>recetas increíbles</em>
          </h1>
          <p className="catalogo-hero-lema mx-auto">Explora cientos de recetas, encuentra nuevas ideas y lleva la cocina a otro nivel con inspiración culinaria diaria.</p>

          <Form onSubmit={buscar} className="catalogo-buscador mx-auto" role="search">
            <i className="bi bi-search" aria-hidden="true" />
            <Form.Control type="search" placeholder="Buscar por nombre o descripción…" aria-label="Buscar recetas"
              value={texto} onChange={(e) => setTexto(e.target.value)} />
            <Button type="submit" variant="success" className="px-4 py-2">Buscar <i className="bi bi-arrow-right" aria-hidden="true" /></Button>
          </Form>

          <ul className="catalogo-hero-datos list-unstyled">
            {totalPublicadas.datos && <li>{totalPublicadas.datos.total} recetas publicadas</li>}
            <li>Paso a paso con tiempos</li>
            <li>Modo cocina con temporizador</li>
          </ul>
        </Container>
      </section>

      {/* Franja de categorías */}
      <section className="catalogo-categorias">
        <Container>
          <div className="catalogo-categorias-lista">
            {[{ categoriaId: '', nombre: 'Todas', icono: 'bi-grid' }, ...(categorias.datos ?? [])].map((c) => {
              const activa = String(categoriaId ?? '') === String(c.categoriaId)
              return (
                <button key={c.categoriaId || 'todas'} type="button" className={`categoria-chip ${activa ? 'activa' : ''}`}
                  aria-pressed={activa} onClick={() => poner({ categoriaId: c.categoriaId })}>
                  <span className="categoria-circulo"><i className={`bi ${c.icono ?? iconoDe(c.nombre)}`} aria-hidden="true" /></span>
                  <span className="categoria-nombre">{c.nombre}</span>
                </button>
              )
            })}
          </div>
        </Container>
      </section>

      <Container fluid className="catalogo-cuerpo px-0">
        <div className="catalogo-layout">
          {/* Filtros */}
          <aside className="filtros-panel card p-4" aria-label="Filtros">
            <div className="filtros-encabezado d-flex justify-content-between align-items-center pb-3">
              <h2 className="filtros-titulo mb-0"><i className="bi bi-sliders me-2" aria-hidden="true" />Filtros</h2>
              <button type="button" className="filtros-limpiar" onClick={limpiar}>Limpiar</button>
            </div>
            <div className="filtros-cuerpo pt-4">
              <Form.Group controlId="f-dificultad">
                <Form.Label className="filtro-etiqueta">Dificultad</Form.Label>
                <div className="filtro-control">
                  <Form.Select className="filtro-select" value={borrador.dificultadId} onChange={(e) => cambiar({ dificultadId: e.target.value })}>
                    <option value="">Todas las dificultades</option>
                    {dificultades.datos?.map((d) => <option key={d.dificultadId} value={d.dificultadId}>{d.nombre}</option>)}
                  </Form.Select>
                  <i className="bi bi-chevron-down" aria-hidden="true" />
                </div>
              </Form.Group>
              <Form.Group controlId="f-tiempo">
                <Form.Label className="filtro-etiqueta">Tiempo máximo</Form.Label>
                <div className="filtro-control">
                  <Form.Select className="filtro-select" value={borrador.tiempoMax} onChange={(e) => cambiar({ tiempoMax: e.target.value })}>
                    <option value="">Cualquier duración</option>
                    {TIEMPOS.map(([m, t]) => <option key={m} value={m}>{t}</option>)}
                  </Form.Select>
                  <i className="bi bi-clock" aria-hidden="true" />
                </div>
              </Form.Group>
              <div>
                <label className="filtro-etiqueta form-label" htmlFor="f-ingrediente">Ingredientes</label>
                <div className="filtro-control filtro-ingrediente">
                  <InputIngrediente id="f-ingrediente" valor={ingrediente} onCambio={setIngrediente} onSeleccion={agregarIngrediente}
                    placeholder="Añadir ingrediente…" aria-label="Filtrar por ingrediente"
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); agregarEscrito() } }} />
                  <button type="button" className="filtro-agregar" title="Añadir ingrediente" aria-label="Añadir ingrediente" onClick={agregarEscrito}>
                    <i className="bi bi-plus-lg" aria-hidden="true" />
                  </button>
                </div>
                {borrador.ing.length > 0 && (
                  <div className="d-flex flex-wrap gap-2 pt-2">
                    {borrador.ing.map((i) => (
                      <span key={i.id} className="filtro-chip">
                        {i.nombre}
                        <button type="button" aria-label={`Quitar ${i.nombre}`} onClick={() => cambiar({ ing: borrador.ing.filter((e) => e.id !== i.id) })}>
                          <i className="bi bi-x" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="filtro-casillas">
                {vegetariana && (
                  <Form.Check id="f-vegetariana" label="Solo recetas vegetarianas"
                    checked={borrador.categoriaId === String(vegetariana.categoriaId)}
                    onChange={(e) => cambiar({ categoriaId: e.target.checked ? String(vegetariana.categoriaId) : '' })} />
                )}
                <Form.Check id="f-video" label="Con video tutorial" checked={borrador.conVideo}
                  onChange={(e) => cambiar({ conVideo: e.target.checked })} />
              </div>
              <Button variant="success" className="filtros-aplicar w-100" onClick={aplicar}>
                Aplicar filtros <i className="bi bi-check-lg" aria-hidden="true" />
              </Button>
            </div>
          </aside>

          {/* Resultados */}
          <div className="catalogo-resultados">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
              <div>
                <h2 className="h2 mb-0">{titulo}</h2>
                {datos && <p className="text-muted small mb-0">{datos.total} receta{datos.total === 1 ? '' : 's'} encontrada{datos.total === 1 ? '' : 's'} para usted</p>}
              </div>
              <div className="d-flex align-items-center gap-2">
                <label htmlFor="orden" className="small text-muted text-nowrap d-none d-sm-inline">Ordenar por:</label>
                <Form.Select id="orden" className="orden-select" value={params.get('orden') ?? ''} onChange={(e) => poner({ orden: e.target.value })}>
                  {ORDENES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </Form.Select>
              </div>
            </div>

            {cargando && <Cargando />}
            {error && <ErrorCarga error={error} />}

            {datos && datos.items.length === 0 && (
              <div className="text-center card p-5">
                <div className="display-5 mb-3" aria-hidden="true">🍽️</div>
                <h3 className="h4">No encontramos recetas</h3>
                <p className="text-muted">Pruebe con otros filtros o con otra búsqueda.</p>
                <div><Button variant="outline-success" onClick={limpiar}>Limpiar filtros</Button></div>
              </div>
            )}

            {datos?.items.length > 0 && (
              <>
                <div className="rejilla-recetas">
                  {datos.items.map((r) => (
                    <TarjetaReceta key={r.recetaId} receta={r}
                      enlace={datos.busquedaId ? `/recetas/${r.recetaId}?busquedaId=${datos.busquedaId}` : undefined} />
                  ))}
                </div>
                <Paginacion pagina={datos.pagina} tamano={datos.tamano} total={datos.total} onCambio={(n) => poner({ pagina: n })} />
              </>
            )}
          </div>
        </div>
      </Container>
    </div>
  )
}
