import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, consulta, urlArchivo } from '../api/client.js'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import Paginacion from '../components/Paginacion.jsx'
import { useCarga } from '../hooks/useCarga.js'

const fechaLarga = (f) => new Date(f).toLocaleDateString('es-CR', { day: 'numeric', month: 'long', year: 'numeric' })

// S-03 Noticias (NT-01)
export default function Noticias() {
  const [pagina, setPagina] = useState(1)
  const url = `/api/noticias${consulta({ pagina, tamano: 10 })}`
  const { datos, error, cargando } = useCarga(() => api.get(url), url)

  return (
    <>
      <h1 className="h3 mb-3">Noticias</h1>
      {cargando && !datos && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">Aún no hay noticias.</p>}
      {datos?.items.map((n) => (
        <article key={n.noticiaId} className="row g-3 py-4 border-bottom">
          {n.imagen && <div className="col-md-3"><img src={urlArchivo(n.imagen)} alt="" loading="lazy" className="w-100 rounded-1 object-fit-cover" style={{ aspectRatio: '4 / 3' }} /></div>}
          <div className={n.imagen ? 'col-md-9' : 'col-12'}>
            <time className="small text-muted" dateTime={n.fechaPublicacion}>{fechaLarga(n.fechaPublicacion)}</time>
            <h2 className="h4 mt-1"><Link to={`/noticias/${n.noticiaId}`} className="text-reset text-decoration-none">{n.titulo}</Link></h2>
            <p className="text-secondary text-break mb-2">{n.contenido.length > 220 ? `${n.contenido.slice(0, 220).trimEnd()}…` : n.contenido}</p>
            <Link to={`/noticias/${n.noticiaId}`} aria-label={`Leer «${n.titulo}»`}>Leer noticia</Link>
          </div>
        </article>
      ))}
      {datos && <Paginacion pagina={datos.pagina} tamano={datos.tamano} total={datos.total} onCambio={setPagina} />}
    </>
  )
}

// S-04 Detalle de noticia (NT-02)
export function DetalleNoticia() {
  const { id } = useParams()
  const { datos: n, error, cargando } = useCarga(() => api.get(`/api/noticias/${id}`), id)

  if (cargando) return <Cargando />
  if (error) return <ErrorCarga error={error} />
  return (
    <article className="mx-auto" style={{ maxWidth: '44rem' }}>
      <Link to="/noticias" className="small"><i className="bi bi-arrow-left me-1" aria-hidden="true" />Noticias</Link>
      <h1 className="mt-3">{n.titulo}</h1>
      <p className="small text-muted">{fechaLarga(n.fechaPublicacion)} · {n.autor}{!n.publicada && ' · Sin publicar'}</p>
      {n.imagen && <img src={urlArchivo(n.imagen)} alt="" className="w-100 rounded-1 mb-4" />}
      <div className="text-break" style={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}>{n.contenido}</div>
    </article>
  )
}
