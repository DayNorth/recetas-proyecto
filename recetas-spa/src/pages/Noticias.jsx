import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import Paginacion from '../components/Paginacion.jsx'
import { useCarga } from '../hooks/useCarga.js'
import { urlArchivo } from '../utils/archivos.js'
import { formatearFechaLarga } from '../utils/formato.js'

export default function Noticias() {
  const [pagina, setPagina] = useState(1)
  const { datos, cargando, error } = useCarga('/noticias', { pagina, tamano: 10 })

  return (
    <>
      <h1 className="h3 mb-3">Noticias</h1>
      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">Aún no hay noticias.</p>}

      {datos?.items.map((noticia) => (
        <article key={noticia.noticiaId} className="row g-3 py-4 border-bottom">
          {noticia.imagen && (
            <div className="col-md-3">
              <img
                src={urlArchivo(noticia.imagen)}
                alt=""
                className="noticia-imagen w-100 rounded-1 object-fit-cover"
              />
            </div>
          )}
          <div className={noticia.imagen ? 'col-md-9' : 'col-12'}>
            <small className="text-muted">{formatearFechaLarga(noticia.fechaPublicacion)}</small>
            <h2 className="h4 mt-1">{noticia.titulo}</h2>
            <p className="text-secondary text-break mb-2">{noticia.contenido.slice(0, 220)}…</p>
            <Link to={`/noticias/${noticia.noticiaId}`}>Leer noticia</Link>
          </div>
        </article>
      ))}

      {datos && (
        <Paginacion
          pagina={pagina}
          tamano={datos.tamano}
          total={datos.total}
          onCambio={setPagina}
        />
      )}
    </>
  )
}

export function DetalleNoticia() {
  const { id } = useParams()
  const { datos: noticia, cargando, error } = useCarga(`/noticias/${id}`)

  if (cargando) return <Cargando />
  if (error) return <ErrorCarga error={error} />

  return (
    <article className="noticia-detalle mx-auto">
      <Link to="/noticias" className="small">
        <i className="bi bi-arrow-left me-1" aria-hidden="true" />
        Noticias
      </Link>
      <h1 className="mt-3">{noticia.titulo}</h1>
      <p className="small text-muted">
        {formatearFechaLarga(noticia.fechaPublicacion)} · {noticia.autor}
        {!noticia.publicada && ' · Sin publicar'}
      </p>
      {noticia.imagen && (
        <img src={urlArchivo(noticia.imagen)} alt="" className="w-100 rounded-1 mb-4" />
      )}
      <div className="noticia-contenido text-break">{noticia.contenido}</div>
    </article>
  )
}
