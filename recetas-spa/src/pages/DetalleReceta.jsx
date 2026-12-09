import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Badge, Button, Col, Dropdown, Form, Modal, Row } from 'react-bootstrap'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api, consulta, urlArchivo } from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useAvisos } from '../components/Avisos.jsx'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import { AgregarALista, BotonVerificar, ModalMotivo, ModoCocina, ReportarContenido, SubirFotoComunidad } from '../components/DetalleExtras.jsx'
import Estrellas from '../components/Estrellas.jsx'
import TarjetaReceta from '../components/TarjetaReceta.jsx'
import { useCarga } from '../hooks/useCarga.js'

const fmt = (n) => Number(n).toLocaleString('es-CR', { maximumFractionDigits: 2 })

// S-02 Detalle de receta (RC-02, RC-03, IN-01 a IN-04, IN-06 a IN-09, CT-04)
export default function DetalleReceta() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const busquedaId = params.get('busquedaId')
  const url = `/api/recetas/${id}${consulta({ busquedaId })}`
  const { datos: receta, error, cargando } = useCarga(() => api.get(url), url)

  if (cargando) return <Cargando />
  if (error) return <ErrorCarga error={error} />
  return <Contenido key={receta.recetaId} receta={receta} />
}

function Contenido({ receta }) {
  const { usuario, esAdmin } = useAuth()
  const avisar = useAvisos()
  const esAutor = usuario?.usuarioId === receta.autor.usuarioId
  const [ingredientes, setIngredientes] = useState(receta.ingredientes)
  const [porciones, setPorciones] = useState(receta.porcionesBase)
  const [meGusta, setMeGusta] = useState({ activo: receta.meGusta ?? false, total: receta.totalMeGusta })
  const [favorito, setFavorito] = useState(receta.favorito ?? false)
  const [imagenActiva, setImagenActiva] = useState(null)
  const [rotas, setRotas] = useState([]) // imágenes cuyo archivo no existe
  const [archivos, setArchivos] = useState(receta.multimedia ?? [])
  const [preparada, setPreparada] = useState({ activo: receta.laPreparo ?? false, total: receta.totalPreparadas ?? 0 })
  const [verificada, setVerificada] = useState(receta.verificada)
  const [modoCocina, setModoCocina] = useState(false)

  // Ingredientes para otras porciones: el servidor escala solo las unidades "escalables".
  useEffect(() => {
    const n = Number(porciones)
    if (!Number.isInteger(n) || n < 1 || n > 1000) return
    if (n === receta.porcionesBase) { setIngredientes(receta.ingredientes); return }
    let vigente = true
    const espera = setTimeout(() => {
      api.get(`/api/recetas/${receta.recetaId}/ingredientes${consulta({ porciones: n })}`)
        .then((r) => vigente && setIngredientes(r.ingredientes))
        .catch((e) => avisar(e.message, 'danger'))
    }, 300)
    return () => { vigente = false; clearTimeout(espera) }
  }, [porciones, receta, avisar])

  // Señales de interés que también deja un visitante sin cuenta: alimentan la conversión del tablero.
  const enviadas = useRef(new Set())
  const señal = useCallback((tipo) => {
    if (enviadas.current.has(tipo)) return
    enviadas.current.add(tipo)
    api.post(`/api/recetas/${receta.recetaId}/interacciones`, { tipo }).catch(() => {})
  }, [receta.recetaId])
  useEffect(() => {
    // LECTURA: 30 s acumulados con la pestaña visible (en segundo plano no suma).
    let segundos = 0
    const lectura = setInterval(() => {
      if (document.hidden || ++segundos < 30) return
      señal('LECTURA')
      clearInterval(lectura)
    }, 1000)
    const imprimio = () => señal('IMPRIMIR')
    window.addEventListener('afterprint', imprimio)
    return () => { clearInterval(lectura); window.removeEventListener('afterprint', imprimio) }
  }, [señal])

  const conSesion = (accion) => async () => {
    if (!usuario) return avisar('Inicie sesión para usar esta opción.', 'warning')
    try { await accion() } catch (e) { avisar(e.message, 'danger') }
  }
  const alternarMeGusta = conSesion(async () =>
    setMeGusta(await (meGusta.activo ? api.del : api.put)(`/api/recetas/${receta.recetaId}/me-gusta`)))
  const alternarFavorito = conSesion(async () => {
    await (favorito ? api.del : api.put)(`/api/recetas/${receta.recetaId}/favorito`)
    setFavorito(!favorito)
  })

  const alternarPreparada = conSesion(async () =>
    setPreparada(await (preparada.activo ? api.del : api.put)(`/api/recetas/${receta.recetaId}/preparada`)))
  const abrirModoCocina = () => { setModoCocina(true); señal('MODO_COCINA') }

  // Archivos del autor (galería principal) y fotos que compartió la comunidad.
  const multimedia = archivos.filter((m) => !m.subidaPorId)
  const deLaComunidad = archivos.filter((m) => m.subidaPorId)
  const quitarFoto = async (m) => {
    if (!window.confirm('¿Quitar esta foto?')) return
    try {
      await api.del(`/api/recetas/${receta.recetaId}/fotos-comunidad/${m.multimediaId}`)
      setArchivos((a) => a.filter((x) => x.multimediaId !== m.multimediaId))
    } catch (e) { avisar(e.message, 'danger') }
  }
  const imagenes = multimedia.filter((m) => m.tipo === 'IMAGEN' && !rotas.includes(m.multimediaId))
  const portada = imagenes.find((m) => m.esPortada) ?? imagenes[0]
  const videos = multimedia.filter((m) => m.tipo === 'VIDEO')
  const documentos = multimedia.filter((m) => m.tipo === 'DOCUMENTO')
  const relacionadas = receta.relacionadas ?? []
  const imagenPrincipal = imagenActiva ?? portada

  const iniciales = receta.autor.nombre?.split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase() || 'U'
  const minutosDePasos = receta.pasos.reduce((total, p) => total + (p.duracionMin ?? 0), 0)
  const fechaCorta = (f) => new Date(f).toLocaleDateString('es-CR', { day: 'numeric', month: 'short', year: 'numeric' })
  const cambiarPorciones = (delta) => {
    setPorciones((p) => Math.min(1000, Math.max(1, (Number(p) || 1) + delta)))
    señal('PORCIONES')
  }
  const datos = [
    ['bi-clock', 'Preparación', `${receta.tiempoPrepMin} min`],
    ['bi-people', 'Porciones', `${porciones}`],
    ['bi-bar-chart', 'Dificultad', receta.dificultad],
  ]

  return (
    <article className="detalle-receta pb-5">
      <style>{`
        .detalle-receta { --receta-verde:#198754; --receta-suave:#f4f4f0; }
        .detalle-receta .barra-ruta { width:100vw; margin:-2rem calc(50% - 50vw) 2rem; background:var(--receta-suave); }
        .detalle-receta .hero { position:relative; aspect-ratio:4/3; border-radius:1rem; overflow:hidden; background:#efeeea; }
        .detalle-receta .hero-img { width:100%; height:100%; object-fit:cover; transition:transform .7s; }
        .detalle-receta .hero:hover .hero-img { transform:scale(1.04); }
        .detalle-receta .hero::after { content:''; position:absolute; inset:0; background:linear-gradient(to top, rgba(0,0,0,.35), transparent 45%); pointer-events:none; }
        .detalle-receta .hero .portada-vacia { height:100%; font-size:5rem; }
        .detalle-receta .boton-redondo { width:2.5rem; height:2.5rem; border-radius:50%; display:inline-grid; place-items:center; padding:0; background:#fff; border:1px solid var(--recetas-linea); color:#3e4941; box-shadow:var(--sombra-1); }
        .detalle-receta .boton-redondo:hover { color:var(--receta-verde); background:#fff; }
        .detalle-receta .hero .boton-redondo { position:absolute; top:1rem; right:1rem; z-index:2; background:rgba(255,255,255,.92); backdrop-filter:blur(6px); }
        .detalle-receta .avatar { width:2.75rem; height:2.75rem; border-radius:50%; display:grid; place-items:center; background:#93f7ba; color:#002110; font-family:var(--recetas-serif); font-weight:600; flex:0 0 auto; }
        .detalle-receta .pastilla { display:inline-flex; align-items:center; gap:.4rem; background:var(--receta-suave); border-radius:50rem; padding:.35rem .9rem; }
        .detalle-receta .datos { display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:.75rem; }
        .detalle-receta .dato { background:var(--receta-suave); border-radius:.75rem; padding:1rem .5rem; text-align:center; }
        .detalle-receta .dato i { color:var(--receta-verde); font-size:1.4rem; }
        .detalle-receta .dato-label { display:block; font-size:.7rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase; color:#6e7a70; margin:.25rem 0 .1rem; }
        .detalle-receta .dato strong { font-family:var(--recetas-serif); font-size:1.3rem; font-weight:500; color:var(--recetas-bosque); }
        .detalle-receta .miniatura { width:96px; height:72px; object-fit:cover; cursor:pointer; border:3px solid transparent; }
        .detalle-receta .miniatura.activa { border-color:var(--receta-verde); }
        .detalle-receta .panel { background:#fff; border:1px solid var(--recetas-linea); border-radius:1rem; box-shadow:var(--sombra-1); }
        .detalle-receta .stepper { display:inline-flex; align-items:center; gap:.5rem; background:var(--receta-suave); border-radius:50rem; padding:.25rem .4rem; }
        .detalle-receta .stepper button { width:1.75rem; height:1.75rem; border-radius:50%; border:0; background:#fff; font-weight:700; line-height:1; }
        .detalle-receta .ingrediente { display:flex; gap:.75rem; align-items:flex-start; padding:.6rem .65rem; border-radius:.5rem; cursor:pointer; margin:0; }
        .detalle-receta .ingrediente:hover { background:var(--receta-suave); }
        .detalle-receta .ingrediente .form-check-input { width:1.2rem; height:1.2rem; margin-top:.15rem; flex:0 0 auto; }
        .detalle-receta .ingrediente:has(input:checked) > span { opacity:.5; text-decoration:line-through; }
        .detalle-receta .cantidad { color:var(--receta-verde); font-weight:700; }
        .detalle-receta .paso { background:#fff; border:1px solid var(--recetas-linea); border-radius:1rem; box-shadow:var(--sombra-1); padding:1.5rem; display:flex; gap:1rem; transition:box-shadow .2s; }
        .detalle-receta .paso:hover { box-shadow:var(--sombra-2); }
        .detalle-receta .paso-numero { width:2.5rem; height:2.5rem; border-radius:50%; display:grid; place-items:center; flex:0 0 auto; background:var(--receta-verde); color:#fff; font-family:var(--recetas-serif); font-size:1.2rem; font-weight:600; }
        .detalle-receta .galeria { display:grid; grid-template-columns:repeat(auto-fill, minmax(200px, 1fr)); gap:1rem; }
        .detalle-receta .galeria img { width:100%; aspect-ratio:1; object-fit:cover; border-radius:.75rem; transition:transform .4s; }
        .detalle-receta .galeria button { border:0; padding:0; background:none; border-radius:.75rem; overflow:hidden; }
        .detalle-receta .galeria button:hover img { transform:scale(1.06); }
        .detalle-receta .rating-stars { display:flex; align-items:center; gap:.1rem; }
        .detalle-receta .star-btn { appearance:none; border:0; background:transparent; color:#cfd4da; cursor:pointer; font-size:1.6rem; line-height:1; padding:.1rem; transition:color .15s ease, transform .15s ease; }
        .detalle-receta .star-btn.active { color:#e8a317; }
        .detalle-receta .star-btn:hover { transform:scale(1.15); }
        .detalle-receta .star-btn:focus-visible { outline:3px solid rgba(25,135,84,.35); outline-offset:2px; border-radius:.25rem; }
        .detalle-receta .star-btn:disabled { cursor:not-allowed; opacity:.65; transform:none; }
        .detalle-receta .opinion-textarea { min-height:110px; resize:vertical; background:var(--receta-suave); border-color:transparent; }
        .detalle-receta .opinion-textarea:focus { background:#fff; }
        .detalle-receta .comentario-avatar { width:2.5rem; height:2.5rem; border-radius:50%; display:grid; place-items:center; background:#cbe9d9; color:#052016; font-family:var(--recetas-serif); font-weight:600; flex:0 0 auto; }
        .detalle-receta .sello-foto { position:absolute; left:1rem; bottom:1rem; z-index:2; background:rgba(255,255,255,.92); backdrop-filter:blur(6px); color:var(--recetas-verde-oscuro); }
        .detalle-receta .etiqueta { background:var(--receta-suave); color:#486356; }
        .detalle-receta .paso-tiempo { white-space:nowrap; font-size:.8rem; color:#6e7a70; }
        .detalle-receta .consejo { background:rgba(162,244,192,.25); border-radius:.75rem; }
        .detalle-receta .cta-cocina { background:var(--receta-verde); color:#fff; border-radius:1rem; }
        .detalle-receta .foto-comunidad { position:relative; border-radius:.75rem; overflow:hidden; }
        .detalle-receta .foto-comunidad figcaption { position:absolute; inset:auto 0 0 0; padding:.6rem .75rem; color:#fff; font-size:.8rem; background:linear-gradient(to top, rgba(0,0,0,.65), transparent); }
        .detalle-receta .foto-comunidad .boton-redondo { position:absolute; top:.5rem; right:.5rem; width:2rem; height:2rem; }
        @media (min-width:992px) { .detalle-receta .ingredientes-fijos { position:sticky; top:90px; } }
        @media print { .detalle-receta .no-imprimir { display:none!important; } .detalle-receta .panel, .detalle-receta .paso { box-shadow:none; } }
      `}</style>

      <div className="barra-ruta py-2 no-imprimir">
        <div className="container small d-flex flex-wrap justify-content-between align-items-center gap-2">
          <nav aria-label="Ruta">
            <Link to="/" className="text-decoration-none text-muted">Catálogo</Link>
            <span className="text-muted mx-2">/</span><span className="text-muted">{receta.categoria}</span>
            <span className="text-muted mx-2">/</span><strong aria-current="page">{receta.titulo}</strong>
          </nav>
          <span className="text-muted d-none d-sm-inline">
            {verificada && <><i className="bi bi-patch-check-fill text-success me-1" aria-hidden="true" />Receta verificada<span className="mx-2">·</span></>}
            Receta #{receta.recetaId}
          </span>
        </div>
      </div>

      {receta.estado !== 'PUBLICADA' &&
        <Alert variant="warning">Esta receta está en estado {receta.estado}: solo usted la puede ver.</Alert>}

      {/* Hero: foto a la izquierda, información y acciones a la derecha */}
      <Row className="g-4 g-xl-5 align-items-start">
        <Col lg={6}>
          <div className="hero shadow-sm">
            {imagenPrincipal
              ? <img src={urlArchivo(imagenPrincipal.ruta)} alt={receta.titulo} className="hero-img"
                  onError={() => { setImagenActiva(null); setRotas((r) => [...r, imagenPrincipal.multimediaId]) }} />
              : <div className="portada-vacia" aria-hidden="true">🍽️</div>}
            {receta.esTendencia && (
              <span className="sello-foto badge rounded-pill px-3 py-2 fw-semibold shadow-sm">
                <i className="bi bi-fire me-1" aria-hidden="true" />Tendencia de la semana
              </span>
            )}
            <button type="button" className="boton-redondo no-imprimir" onClick={alternarMeGusta} aria-pressed={meGusta.activo} aria-label="Me gusta">
              <i className={`bi ${meGusta.activo ? 'bi-heart-fill text-danger' : 'bi-heart'}`} aria-hidden="true" />
            </button>
          </div>
          <div className="d-flex justify-content-between align-items-center small text-muted mt-2 px-1">
            <span>
              {imagenPrincipal?.ruta.startsWith('/images/') ? <a href="/images/recetas/CREDITOS.txt" target="_blank" rel="noreferrer">Foto: Wikimedia Commons</a>
                : imagenPrincipal?.ruta.startsWith('http') ? `Foto: ${new URL(imagenPrincipal.ruta).hostname.replace('www.', '')}`
                : imagenPrincipal && `Foto por ${receta.autor.nombre}`}
            </span>
            {imagenes.length + deLaComunidad.length > 1 && <a href="#galeria" className="text-decoration-none no-imprimir"><i className="bi bi-images me-1" aria-hidden="true" />Ver {imagenes.length + deLaComunidad.length} fotos</a>}
          </div>
          {imagenes.length > 1 && (
            <div className="d-flex gap-2 mt-2 overflow-auto pb-1 no-imprimir">
              {imagenes.map((m) => (
                <button key={m.multimediaId} type="button" className="border-0 bg-transparent p-0" onClick={() => setImagenActiva(m)} aria-label="Ver imagen">
                  <img src={urlArchivo(m.ruta)} alt={m.descripcion ?? ''} className={`rounded miniatura ${imagenPrincipal === m ? 'activa' : ''}`} loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </Col>

        <Col lg={6} className="d-flex flex-column gap-3">
          <div className="d-flex flex-wrap gap-2">
            <Badge bg="" pill className="px-3 py-2 fw-semibold" style={{ background: '#a2f4c0', color: '#002110' }}>{receta.categoria}</Badge>
            <Badge bg="" pill className="px-3 py-2 fw-semibold" style={{ background: '#e9e8e4', color: '#3e4941' }}><i className="bi bi-bar-chart me-1" aria-hidden="true" />{receta.dificultad}</Badge>
            {receta.etiquetas?.map((e) => <Badge key={e} bg="" pill className="etiqueta px-3 py-2 fw-semibold">{e}</Badge>)}
            {receta.estado !== 'PUBLICADA' && <Badge bg="warning" text="dark" pill className="px-3 py-2">{receta.estado}</Badge>}
          </div>
          <h1 className="display-5 mb-0">{receta.titulo}</h1>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div className="d-flex align-items-center gap-3">
              <div className="avatar" aria-hidden="true">{iniciales}</div>
              <div className="lh-sm">
                <strong className="d-block">por {receta.autor.nombre}</strong>
                <span className="small text-muted">Publicada {fechaCorta(receta.fechaCreacion)}</span>
              </div>
            </div>
            <div className="pastilla">
              <i className="bi bi-star-fill" style={{ color: '#e8a317' }} aria-hidden="true" />
              <strong>{Number(receta.calificacionPromedio ?? 0).toFixed(1)}</strong>
              <span className="small text-muted">({receta.totalCalificaciones ?? 0})</span>
              <a href="#titulo-comentarios" className="small fw-semibold text-decoration-none ms-1 no-imprimir">Calificar</a>
            </div>
          </div>

          {receta.descripcion && <p className="text-secondary mb-0" style={{ fontSize: "1.05rem", lineHeight: 1.6, maxWidth: "65ch" }}>{receta.descripcion}</p>}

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
            <Button variant="light" className="border shadow-sm" onClick={alternarMeGusta} aria-pressed={meGusta.activo}>
              <i className={`bi ${meGusta.activo ? 'bi-heart-fill' : 'bi-heart'} text-danger me-2`} aria-hidden="true" />{meGusta.total}
              <span className="visually-hidden"> me gusta</span>
            </Button>
            <Button variant={favorito ? 'outline-success' : 'success'} className="flex-grow-1 shadow-sm" style={{ minWidth: 200 }} onClick={alternarFavorito} aria-pressed={favorito}>
              <i className={`bi ${favorito ? 'bi-bookmark-check-fill' : 'bi-bookmark'} me-2`} aria-hidden="true" />
              {favorito ? 'Guardada en favoritos' : 'Guardar en favoritos'}
            </Button>
            <AgregarALista receta={receta} porciones={porciones} />
            <Compartir recetaId={receta.recetaId} />
            {esAutor && <Button as={Link} to={`/recetas/${receta.recetaId}/editar`} variant="light" className="border"><i className="bi bi-pencil me-1" aria-hidden="true" />Editar</Button>}
            {esAdmin && <BotonVerificar recetaId={receta.recetaId} verificada={verificada} onCambio={setVerificada} />}
            {esAdmin && <ModerarReceta receta={receta} />}
            <Button className="boton-redondo" variant="light" onClick={() => window.print()} title="Imprimir receta" aria-label="Imprimir receta">
              <i className="bi bi-printer" aria-hidden="true" />
            </Button>
          </div>
          <div className="d-flex flex-wrap justify-content-between gap-2 small text-muted px-1 no-imprimir">
            <span>{receta.fechaActualizacion ? `Última actualización: ${fechaCorta(receta.fechaActualizacion)}` : `Sin cambios desde que se publicó`}</span>
            {!esAutor && <ReportarContenido recetaId={receta.recetaId} />}
          </div>
        </Col>
      </Row>

      {/* Cocina: ingredientes fijos a la izquierda, pasos a la derecha */}
      <Row className="g-4 g-xl-5 mt-2 align-items-start">
        <Col lg={5}>
          <div className="ingredientes-fijos">
          <div className="panel p-4">
            <div className="d-flex justify-content-between align-items-center gap-3 mb-1">
              <h2 className="h3 mb-0"><i className="bi bi-basket text-success me-2" aria-hidden="true" />Ingredientes</h2>
              <div className="stepper no-imprimir" role="group" aria-label="Porciones">
                <button type="button" onClick={() => cambiarPorciones(-1)} disabled={Number(porciones) <= 1} aria-label="Menos porciones">−</button>
                <span className="small fw-semibold text-success text-center" style={{ minWidth: '5.5rem' }} aria-live="polite">{porciones} porciones</span>
                <button type="button" onClick={() => cambiarPorciones(1)} aria-label="Más porciones">+</button>
              </div>
            </div>
            <p className="small text-muted mb-3 no-imprimir">Marque los ingredientes a medida que los aliste.</p>
            <div>
              {ingredientes.map((i) => (
                <label key={i.ingredienteId} className="ingrediente">
                  <input type="checkbox" className="form-check-input no-imprimir" />
                  <span><span className="cantidad">{fmt(i.cantidad)} {i.unidad}</span> {i.ingrediente}{i.nota && <span className="text-muted"> ({i.nota})</span>}</span>
                </label>
              ))}
            </div>
            {receta.consejo && (
              <div className="consejo p-3 mt-3">
                <div className="small fw-bold text-success mb-1"><i className="bi bi-lightbulb me-1" aria-hidden="true" />Consejo de {receta.autor.nombre.split(' ')[0]}</div>
                <p className="small text-secondary mb-0" style={{ lineHeight: 1.6 }}>{receta.consejo}</p>
              </div>
            )}
          </div>
          <div className="cta-cocina p-3 mt-3 d-flex flex-wrap justify-content-between align-items-center gap-2 no-imprimir">
            <div>
              <div className="titulo-serif fs-5 text-white">¿Va a cocinar ahora?</div>
              <div className="small" style={{ color: '#d7efe0' }}>Un paso a la vez, con temporizador y la pantalla encendida.</div>
            </div>
            <Button variant="light" className="text-success fw-semibold" onClick={abrirModoCocina}>
              <i className="bi bi-play-circle me-1" aria-hidden="true" />Iniciar modo cocina
            </Button>
          </div>
          </div>
        </Col>
        <Col lg={7}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h2 className="h2 mb-0">Preparación paso a paso</h2>
            <span className="pastilla small text-muted">{receta.pasos.length} pasos · {minutosDePasos} min</span>
          </div>
          <div className="d-grid gap-3">
            {receta.pasos.map((p) => (
              <div className="paso" key={p.numero}>
                <span className="paso-numero">{p.numero}</span>
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <h3 className="h5 mb-0">{p.titulo ?? `Paso ${p.numero}`}</h3>
                    <span className="paso-tiempo"><i className="bi bi-stopwatch me-1" aria-hidden="true" />{p.duracionMin} min</span>
                  </div>
                  <p className="mb-0 text-secondary" style={{ lineHeight: 1.7 }}>{p.descripcion}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="panel p-3 mt-3 d-flex flex-wrap justify-content-between align-items-center gap-3 no-imprimir">
            <div className="d-flex align-items-center gap-3">
              <i className="bi bi-check-circle-fill text-success fs-3" aria-hidden="true" />
              <div>
                <div className="fw-semibold">¿Completó todos los pasos?</div>
                <div className="small text-muted">
                  {preparada.total > 0 ? `${preparada.total} ${preparada.total === 1 ? 'persona la preparó' : 'personas la prepararon'}. ` : ''}
                  Comparta su versión con una foto.
                </div>
              </div>
            </div>
            <div className="d-flex flex-wrap gap-2">
              {!esAutor && <SubirFotoComunidad recetaId={receta.recetaId} onSubida={(m) => setArchivos((a) => [...a, m])} />}
              <Button variant={preparada.activo ? 'outline-success' : 'success'} onClick={alternarPreparada} aria-pressed={preparada.activo}>
                <i className={`bi ${preparada.activo ? 'bi-check2-circle' : 'bi-egg-fried'} me-1`} aria-hidden="true" />
                {preparada.activo ? 'La preparé' : 'He cocinado esto'}
              </Button>
            </div>
          </div>
        </Col>
      </Row>
      <ModoCocina pasos={receta.pasos} titulo={receta.titulo} abierto={modoCocina} onCerrar={() => setModoCocina(false)} />

      {(imagenes.length > 0 || videos.length > 0 || documentos.length > 0) && (
        <section className="mt-5" id="galeria">
          <h2 className="h3 mb-3">Fotos y videos</h2>
          {imagenes.length > 0 && (
            <div className="galeria">
              {imagenes.map((m) => (
                <button key={m.multimediaId} type="button" onClick={() => { setImagenActiva(m); window.scrollTo({ top: 0, behavior: 'smooth' }) }} aria-label="Ver imagen en grande">
                  <img src={urlArchivo(m.ruta)} alt={m.descripcion ?? receta.titulo} loading="lazy" />
                </button>
              ))}
            </div>
          )}
          {videos.length > 0 && (
            <div className="row g-3 mt-1">
              {videos.map((v) => (
                <div key={v.multimediaId} className="col-lg-6">
                  <div className="ratio ratio-16x9 rounded-3 overflow-hidden"><iframe src={v.ruta} title={v.descripcion ?? 'Video de la receta'} allowFullScreen /></div>
                </div>
              ))}
            </div>
          )}
          {documentos.length > 0 && <p className="mt-3">{documentos.map((d) => <a key={d.multimediaId} href={urlArchivo(d.ruta)} target="_blank" rel="noreferrer" className="me-3" onClick={() => señal('DOCUMENTO')}><i className="bi bi-file-earmark-text me-1" aria-hidden="true" />{d.descripcion ?? 'Documento'}</a>)}</p>}
        </section>
      )}

      <section className="mt-5 no-imprimir" id={imagenes.length || videos.length || documentos.length ? undefined : 'galeria'}>
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
          <div>
            <h2 className="h3 mb-0">Fotos de la comunidad</h2>
            <p className="small text-muted mb-0">Resultados de quienes ya prepararon esta receta en casa.</p>
          </div>
          {!esAutor && <SubirFotoComunidad recetaId={receta.recetaId} onSubida={(m) => setArchivos((a) => [...a, m])} />}
        </div>
        {deLaComunidad.length === 0
          ? <p className="text-muted small">Aún no hay fotos. {!esAutor && '¡Sea la primera persona en compartir la suya!'}</p>
          : (
            <div className="galeria">
              {deLaComunidad.map((m) => (
                <figure key={m.multimediaId} className="foto-comunidad m-0">
                  <img src={urlArchivo(m.ruta)} alt={m.descripcion ?? `Foto de ${m.subidaPor}`} loading="lazy"
                    style={{ width: '100%', aspectRatio: 1, objectFit: 'cover' }} />
                  <figcaption>Foto por {m.subidaPor}</figcaption>
                  {(usuario?.usuarioId === m.subidaPorId || esAutor || esAdmin) && (
                    <button type="button" className="boton-redondo" onClick={() => quitarFoto(m)} aria-label="Quitar foto">
                      <i className="bi bi-trash" aria-hidden="true" />
                    </button>
                  )}
                </figure>
              ))}
            </div>
          )}
      </section>

      <div className="mt-5"><Comentarios recetaId={receta.recetaId} miCalificacion={receta.miCalificacion} miComentario={receta.miComentario} esAutor={esAutor} /></div>

      {relacionadas.length > 0 && (
        <section className="mt-5">
          <div className="d-flex justify-content-between align-items-end mb-3">
            <div>
              <h2 className="h3 mb-0">Recetas relacionadas</h2>
              <p className="small text-muted mb-0">Otras ideas de {receta.categoria?.toLowerCase()} que le pueden gustar.</p>
            </div>
            <Link to="/" className="fw-semibold text-decoration-none">Ver más recetas <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          <Row className="g-3">{relacionadas.map((r) => <Col sm={6} lg={3} key={r.recetaId}><TarjetaReceta receta={r} /></Col>)}</Row>
        </section>
      )}
    </article>
  )
}

// El admin "elimina" retirando la receta (estado MODERADA, con motivo e historial); se puede restaurar.
function ModerarReceta({ receta }) {
  const avisar = useAvisos()
  const navegar = useNavigate()
  const retirada = receta.estado === 'MODERADA'
  const accion = retirada ? 'Restaurar' : 'Eliminar'
  const [abierto, setAbierto] = useState(false)

  const ejecutar = async (motivo) => {
    await api.post(`/api/moderacion/recetas/${receta.recetaId}/${retirada ? 'restaurar' : 'retirar'}`, { motivo })
    avisar(retirada ? 'Receta restaurada.' : 'Receta eliminada.')
    navegar(retirada ? 0 : '/')
  }
  return (
    <>
      <Button variant={retirada ? 'outline-success' : 'danger'} onClick={() => setAbierto(true)}>{accion}</Button>
      <ModalMotivo abierto={abierto} titulo={`${accion} receta`} accion={accion} variante={retirada ? 'success' : 'danger'}
        onCerrar={() => setAbierto(false)} onEnviar={ejecutar}>
        {retirada ? 'La receta volverá a verse en el catálogo.' : <>«{receta.titulo}» dejará de verse en el catálogo. Podrá restaurarla después.</>}
      </ModalMotivo>
    </>
  )
}

// IN-09 Compartir: registra el compartido y abre la red (Instagram no admite enlace: se copia la URL).
function Compartir({ recetaId }) {
  const redes = useCarga(() => api.get('/api/redes-sociales'), 'redes')
  const avisar = useAvisos()

  const compartir = async (red) => {
    try {
      const r = await api.post(`/api/recetas/${recetaId}/compartir`, { redId: red.redId })
      if (r.enlace) window.open(r.enlace, '_blank', 'noopener')
      else { await navigator.clipboard?.writeText(r.url); avisar('Enlace copiado: péguelo en la red social.') }
    } catch (e) { avisar(e.message, 'danger') }
  }

  const obtenerIconoRed = (nombre) => {
    const clave = nombre?.toLowerCase().trim() || ''
    if (clave.includes('facebook')) return 'bi-facebook text-primary'
    if (clave.includes('whatsapp')) return 'bi-whatsapp text-success'
    if (clave === 'x' || clave.includes('twitter')) return 'bi-twitter-x text-dark'
    if (clave.includes('instagram')) return 'bi-instagram text-danger'
    return 'bi-link-45deg text-secondary'
  }

  return (
    <Dropdown>
      <Dropdown.Toggle variant="light" className="border text-success">
        <i className="bi bi-share me-1" aria-hidden="true"></i>
        Compartir
      </Dropdown.Toggle>
      <Dropdown.Menu className="shadow-sm">
        <Dropdown.Header>Compartir en</Dropdown.Header>
        {redes.datos?.map((r) => (
          <Dropdown.Item
            key={r.redId}
            onClick={() => compartir(r)}
            className="d-flex align-items-center gap-2 py-2"
          >
            <i className={`bi ${obtenerIconoRed(r.nombre)}`} aria-hidden="true"></i>
            <span>{r.nombre}</span>
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  )
}

// IN-06 a IN-08: comentarios visibles, promedio y mi calificación.
function Comentarios({ recetaId, miCalificacion, miComentario, esAutor }) {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const [pagina, setPagina] = useState(1)
  const [orden, setOrden] = useState('recientes')
  const clave = `${recetaId}-${pagina}-${orden}`
  const { datos, error, cargando, recargar } = useCarga(
    () => api.get(`/api/recetas/${recetaId}/comentarios${consulta({ pagina, tamano: 10, orden })}`),
    clave
  )
  const [calificacion, setCalificacion] = useState(miCalificacion ?? '')
  const [hoverCalificacion, setHoverCalificacion] = useState(0)
  const [comentario, setComentario] = useState(miComentario ?? '')
  const [tieneOpinion, setTieneOpinion] = useState(miCalificacion != null || miComentario != null)
  const [enviando, setEnviando] = useState(false)
  const limiteComentario = 500
  const comentarioLimpio = comentario.trim()
  const formularioVacio = calificacion === '' && comentarioLimpio === ''
  const valorVisible = hoverCalificacion || Number(calificacion) || 0
  const etiquetas = ['', 'Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente']

  useEffect(() => {
    setCalificacion(miCalificacion ?? '')
    setHoverCalificacion(0)
    setComentario(miComentario ?? '')
    setTieneOpinion(miCalificacion != null || miComentario != null)
    setPagina(1)
  }, [recetaId, miCalificacion, miComentario])

  const actualizarListado = () => {
    if (pagina === 1) recargar()
    else setPagina(1)
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (formularioVacio || enviando) return

    const valor = calificacion === '' ? null : Number(calificacion)
    if (valor != null && (!Number.isInteger(valor) || valor < 1 || valor > 5)) {
      avisar('Seleccione una calificación válida entre 1 y 5.', 'warning')
      return
    }

    setEnviando(true)
    try {
      await api.put(`/api/recetas/${recetaId}/calificacion`, {
        calificacion: valor,
        comentario: comentarioLimpio || null
      })
      setComentario(comentarioLimpio) // se conserva: guardar de nuevo reemplaza toda la opinión
      setTieneOpinion(true)
      actualizarListado()
      avisar('Su opinión se guardó correctamente.', 'success')
    } catch (err) {
      avisar(err?.message || 'No fue posible guardar su opinión.', 'danger')
    } finally {
      setEnviando(false)
    }
  }

  const borrar = async () => {
    if (enviando || !window.confirm('¿Desea eliminar su calificación y comentario?')) return
    setEnviando(true)
    try {
      await api.del(`/api/recetas/${recetaId}/calificacion`)
      setCalificacion('')
      setHoverCalificacion(0)
      setComentario('')
      setTieneOpinion(false)
      actualizarListado()
      avisar('Su opinión fue eliminada.', 'success')
    } catch (err) {
      avisar(err?.message || 'No fue posible eliminar su opinión.', 'danger')
    } finally {
      setEnviando(false)
    }
  }

  const seleccionarEstrella = (valor) => {
    if (!enviando) setCalificacion(valor)
  }

  const manejarTecladoEstrella = (e, valor) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      setCalificacion(Math.min(5, valor + 1))
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      setCalificacion(Math.max(1, valor - 1))
    }
  }

  return (
    <section aria-labelledby="titulo-comentarios">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 id="titulo-comentarios" className="h3 mb-0">
          Comentarios {datos && <small className="text-muted fw-normal">({datos.total})</small>}
        </h2>
        <Form.Group className="d-flex align-items-center gap-2 no-imprimir" controlId="orden-comentarios">
          <Form.Label className="small text-muted mb-0 text-nowrap">Ordenar por</Form.Label>
          <Form.Select size="sm" value={orden} onChange={(e) => { setOrden(e.target.value); setPagina(1) }}>
            <option value="recientes">Más recientes</option>
            <option value="utiles">Más útiles</option>
            <option value="calificacion">Mejor calificación</option>
          </Form.Select>
        </Form.Group>
      </div>

      {usuario && !esAutor && (
        <div className="panel p-4 mb-3 no-imprimir">
            <Form onSubmit={enviar} noValidate>
              <Form.Group>
                <Form.Label htmlFor="comentario" className="fw-semibold">¿Preparó esta receta o tiene alguna duda?</Form.Label>
                <Form.Control
                  id="comentario"
                  className="opinion-textarea"
                  as="textarea"
                  rows={3}
                  maxLength={limiteComentario}
                  value={comentario}
                  disabled={enviando}
                  placeholder="Escriba un comentario o pregunta sobre la receta…"
                  onChange={(e) => setComentario(e.target.value)}
                  aria-describedby="contador-comentario"
                />
                <Form.Text id="contador-comentario" className="d-block text-end">
                  {comentario.length}/{limiteComentario}
                </Form.Text>
              </Form.Group>

              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mt-1">
              <Form.Group className="d-flex align-items-center gap-2 flex-wrap mb-0">
                <span className="small text-muted">Su calificación:</span>
                <div
                  className="rating-stars"
                  role="radiogroup"
                  aria-label="Calificación de la receta"
                  onMouseLeave={() => setHoverCalificacion(0)}
                >
                  {[1, 2, 3, 4, 5].map((estrella) => (
                    <button
                      key={estrella}
                      type="button"
                      role="radio"
                      aria-checked={Number(calificacion) === estrella}
                      aria-label={`${estrella} ${estrella === 1 ? 'estrella' : 'estrellas'} de 5`}
                      className={`star-btn ${estrella <= valorVisible ? 'active' : ''}`}
                      disabled={enviando}
                      onClick={() => seleccionarEstrella(estrella)}
                      onMouseEnter={() => setHoverCalificacion(estrella)}
                      onFocus={() => setHoverCalificacion(estrella)}
                      onBlur={() => setHoverCalificacion(0)}
                      onKeyDown={(e) => manejarTecladoEstrella(e, estrella)}
                    >
                      <span aria-hidden="true">★</span>
                    </button>
                  ))}
                </div>
                <span className="small text-muted" aria-live="polite">
                  {valorVisible ? etiquetas[valorVisible] : ''}
                </span>
              </Form.Group>

              <div className="d-flex flex-wrap gap-2 justify-content-end">
                {tieneOpinion && (
                  <Button variant="outline-danger" type="button" disabled={enviando} onClick={borrar}>
                    Eliminar opinión
                  </Button>
                )}
                <Button variant="success" type="submit" className="px-4" disabled={enviando || formularioVacio}>
                  {enviando ? 'Publicando…' : tieneOpinion ? 'Actualizar opinión' : 'Publicar'}
                </Button>
              </div>
              </div>
            </Form>
        </div>
      )}

      {!usuario && <p className="small text-muted"><Link to="/login">Inicie sesión</Link> para calificar o comentar.</p>}
      {usuario && esAutor && <p className="small text-muted">No puede calificar su propia receta.</p>}
      <div aria-live="polite">{cargando && <Cargando />}</div>
      {error && <ErrorCarga error={error} />}
      {!cargando && !error && datos?.items.length === 0 && <p className="text-muted">Aún no hay comentarios.</p>}

      {!cargando && !error && datos?.items.length > 0 && (
        <div className="d-grid gap-3">
            {datos.items.map((c) => <ComentarioItem key={c.comentarioId} c={c} onCambio={recargar} />)}
        </div>
      )}

      {datos && datos.total > datos.tamano && (
        <nav className="mt-3 d-flex gap-2 no-imprimir" aria-label="Paginación de comentarios">
          <Button size="sm" variant="outline-secondary" disabled={pagina <= 1 || cargando} onClick={() => setPagina((p) => p - 1)}>Anterior</Button>
          <Button size="sm" variant="outline-secondary" disabled={pagina * datos.tamano >= datos.total || cargando} onClick={() => setPagina((p) => p + 1)}>Siguiente</Button>
        </nav>
      )}
    </section>
  )
}

// Un comentario con "útil" (me gusta), respuestas anidadas y el sello "Autor" en las del autor de la receta.
function ComentarioItem({ c, onCambio }) {
  const { usuario, esAdmin } = useAuth()
  const avisar = useAvisos()
  const [util, setUtil] = useState({ activo: c.marcadoUtil ?? false, total: c.totalUtil ?? 0 })
  const [respondiendo, setRespondiendo] = useState(false)
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [retirando, setRetirando] = useState(null) // { tipo: 'comentarios' | 'respuestas', id }
  const esPropio = usuario?.usuarioId === c.usuarioId

  const alternarUtil = async () => {
    if (!usuario) return avisar('Inicie sesión para marcar comentarios útiles.', 'warning')
    try { setUtil(await (util.activo ? api.del : api.put)(`/api/comentarios/${c.comentarioId}/util`)) } catch (e) { avisar(e.message, 'danger') }
  }
  const responder = async (e) => {
    e.preventDefault()
    setEnviando(true)
    try {
      await api.post(`/api/comentarios/${c.comentarioId}/respuestas`, { texto: texto.trim() })
      setTexto(''); setRespondiendo(false); onCambio()
    } catch (err) { avisar(err.message, 'danger') } finally { setEnviando(false) }
  }
  const retirar = async (motivo) => {
    await api.post(`/api/moderacion/${retirando.tipo}/${retirando.id}/retirar`, { motivo })
    avisar('Contenido retirado.')
    setRetirando(null)
    onCambio()
  }
  const borrarRespuesta = async (r) => {
    if (!window.confirm('¿Borrar esta respuesta?')) return
    try { await api.del(`/api/respuestas/${r.respuestaId}`); onCambio() } catch (e) { avisar(e.message, 'danger') }
  }

  return (
    <article className="panel p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center gap-2">
        <div className="d-flex align-items-center gap-3">
          <div className="comentario-avatar" aria-hidden="true">{c.usuario?.charAt(0)?.toUpperCase() ?? 'U'}</div>
          <div className="lh-sm">
            <strong className="d-block">{c.usuario}</strong>
            <time className="text-muted small" dateTime={c.fecha}>{new Date(c.fecha).toLocaleDateString('es-CR')}</time>
          </div>
        </div>
        {c.calificacion != null && (
          <span style={{ color: '#e8a317' }} aria-label={`${c.calificacion} de 5 estrellas`}>
            {'★'.repeat(c.calificacion)}<span aria-hidden="true" className="text-body-tertiary">{'★'.repeat(5 - c.calificacion)}</span>
          </span>
        )}
      </div>
      <div style={{ paddingLeft: '3.5rem' }}>
        {c.comentario && <p className="mb-0 mt-2 text-break text-secondary" style={{ lineHeight: 1.6 }}>{c.comentario}</p>}
        <div className="d-flex flex-wrap gap-3 mt-2 small no-imprimir">
          <button type="button" className={`btn btn-link btn-sm p-0 text-decoration-none ${util.activo ? 'text-success' : 'text-muted'}`}
            onClick={alternarUtil} disabled={esPropio} aria-pressed={util.activo} title={esPropio ? 'Es su comentario' : 'Marcar como útil'}>
            <i className={`bi ${util.activo ? 'bi-hand-thumbs-up-fill' : 'bi-hand-thumbs-up'} me-1`} aria-hidden="true" />{util.total}
            <span className="visually-hidden"> personas lo encontraron útil</span>
          </button>
          {usuario && (
            <button type="button" className="btn btn-link btn-sm p-0 text-muted text-decoration-none" onClick={() => setRespondiendo(!respondiendo)}>
              Responder
            </button>
          )}
          {!esPropio && <ReportarContenido comentarioId={c.comentarioId} />}
          {esAdmin && (
            <button type="button" className="btn btn-link btn-sm p-0 text-danger text-decoration-none" onClick={() => setRetirando({ tipo: 'comentarios', id: c.comentarioId })}>
              Retirar
            </button>
          )}
        </div>

        <ModalMotivo abierto={!!retirando} titulo={retirando?.tipo === 'respuestas' ? 'Retirar respuesta' : 'Retirar comentario'} accion="Retirar" variante="danger"
          onCerrar={() => setRetirando(null)} onEnviar={retirar}>
          Dejará de verse. Podrá restaurarse desde Moderación → Historial.
        </ModalMotivo>

        {c.respuestas?.map((r) => (
          <div key={r.respuestaId} className="mt-3 p-3 rounded-3" style={{ background: 'var(--receta-suave)' }}>
            <div className="d-flex flex-wrap align-items-center gap-2 small">
              <strong className="text-success">{r.usuario}</strong>
              {r.esAutorDeLaReceta && <Badge bg="success" pill style={{ fontSize: '.65rem' }}>Autor</Badge>}
              <span className="text-muted">· {new Date(r.fecha).toLocaleDateString('es-CR')}</span>
              {usuario?.usuarioId === r.usuarioId && (
                <button type="button" className="btn btn-link btn-sm p-0 ms-auto text-muted no-imprimir" onClick={() => borrarRespuesta(r)} aria-label="Borrar respuesta">
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>
              )}
            </div>
            <p className="small text-secondary mb-0 mt-1 text-break">{r.texto}</p>
            {usuario?.usuarioId !== r.usuarioId && (
              <div className="d-flex flex-wrap gap-3 mt-2 no-imprimir">
                <ReportarContenido respuestaId={r.respuestaId} />
                {esAdmin && (
                  <button type="button" className="btn btn-link btn-sm p-0 text-danger text-decoration-none" onClick={() => setRetirando({ tipo: 'respuestas', id: r.respuestaId })}>
                    Retirar
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {respondiendo && (
          <Form onSubmit={responder} className="mt-3 no-imprimir">
            <Form.Control as="textarea" rows={2} maxLength={500} value={texto} autoFocus aria-label="Su respuesta"
              placeholder="Escriba su respuesta…" onChange={(e) => setTexto(e.target.value)} />
            <div className="d-flex justify-content-end gap-2 mt-2">
              <Button size="sm" variant="light" className="border" onClick={() => setRespondiendo(false)}>Cancelar</Button>
              <Button size="sm" type="submit" variant="success" disabled={enviando || !texto.trim()}>{enviando ? 'Enviando…' : 'Responder'}</Button>
            </div>
          </Form>
        )}
      </div>
    </article>
  )
}
