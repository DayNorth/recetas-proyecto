import { useState } from 'react'
import { Alert, Badge, Button, Form, Modal, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { api, consulta } from '../../api/client.js'
import { useAvisos } from '../../components/Avisos.jsx'
import Campo, { errorDe } from '../../components/Campo.jsx'
import Cargando, { ErrorCarga } from '../../components/Cargando.jsx'
import Paginacion from '../../components/Paginacion.jsx'
import { useCarga } from '../../hooks/useCarga.js'

// El API recibe las noticias como formulario, porque pueden llevar imagen.
const aFormulario = (campos) => {
  const cuerpo = new FormData()
  Object.entries(campos).forEach(([k, v]) => v != null && cuerpo.append(k, v))
  return cuerpo
}

// S-21 Noticias (NT-01 a NT-05): crear, editar, publicar y despublicar.
export default function AdminNoticias() {
  const avisar = useAvisos()
  const [pagina, setPagina] = useState(1)
  const [editando, setEditando] = useState(null) // null = cerrado; {} = nueva; {noticiaId,…} = editar
  const url = `/api/noticias${consulta({ incluirNoPublicadas: true, pagina, tamano: 20 })}`
  const { datos, error, cargando, recargar } = useCarga(() => api.get(url), url)

  const alternar = async (n) => {
    try {
      if (n.publicada) await api.del(`/api/noticias/${n.noticiaId}`)
      else await api.put(`/api/noticias/${n.noticiaId}`, aFormulario({ titulo: n.titulo, contenido: n.contenido, publicada: true }))
      avisar(n.publicada ? 'Noticia despublicada.' : 'Noticia publicada.')
      recargar()
    } catch (e) { avisar(e.message, 'danger') }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Noticias</h1>
        <Button onClick={() => setEditando({})}>Nueva noticia</Button>
      </div>
      {cargando && !datos && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">Aún no hay noticias.</p>}
      {datos?.items.length > 0 && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead><tr><th>Título</th><th>Fecha</th><th>Autor</th><th>Estado</th><th><span className="visually-hidden">Acciones</span></th></tr></thead>
            <tbody>
              {datos.items.map((n) => (
                <tr key={n.noticiaId}>
                  <td className="text-break"><Link to={`/noticias/${n.noticiaId}`}>{n.titulo}</Link></td>
                  <td className="text-nowrap">{new Date(n.fechaPublicacion).toLocaleDateString('es-CR')}</td>
                  <td>{n.autor}</td>
                  <td><Badge bg={n.publicada ? 'success' : 'secondary'}>{n.publicada ? 'Publicada' : 'Sin publicar'}</Badge></td>
                  <td className="text-end text-nowrap">
                    <Button size="sm" variant="outline-primary" className="me-1" onClick={() => setEditando(n)}>Editar</Button>
                    <Button size="sm" variant={n.publicada ? 'outline-danger' : 'outline-success'} onClick={() => alternar(n)}>{n.publicada ? 'Despublicar' : 'Publicar'}</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
      {datos && <Paginacion pagina={datos.pagina} tamano={datos.tamano} total={datos.total} onCambio={setPagina} />}
      {editando && <FormularioNoticia noticia={editando} onCerrar={() => setEditando(null)} onGuardada={() => { setEditando(null); recargar() }} />}
    </>
  )
}

function FormularioNoticia({ noticia, onCerrar, onGuardada }) {
  const avisar = useAvisos()
  const nueva = !noticia.noticiaId
  const [titulo, setTitulo] = useState(noticia.titulo ?? '')
  const [contenido, setContenido] = useState(noticia.contenido ?? '')
  const [publicada, setPublicada] = useState(noticia.publicada ?? true)
  const [imagen, setImagen] = useState(null)
  const [quitarImagen, setQuitarImagen] = useState(false)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      const cuerpo = aFormulario({ titulo: titulo.trim(), contenido: contenido.trim(), publicada, imagen, quitarImagen })
      await (nueva ? api.post('/api/noticias', cuerpo) : api.put(`/api/noticias/${noticia.noticiaId}`, cuerpo))
      avisar('Noticia guardada.')
      onGuardada()
    } catch (err) { setError(err); setEnviando(false) }
  }

  return (
    <Modal show onHide={onCerrar} size="lg">
      <Form onSubmit={enviar} noValidate>
        <Modal.Header closeButton><Modal.Title as="h2" className="h5">{nueva ? 'Nueva noticia' : 'Editar noticia'}</Modal.Title></Modal.Header>
        <Modal.Body>
          {error && !Object.keys(error.errores).length && <Alert variant="danger">{error.message}</Alert>}
          <Campo id="noticia-titulo" etiqueta="Título" error={errorDe(error, 'titulo')}>
            <Form.Control value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={150} autoFocus />
          </Campo>
          <Campo id="noticia-contenido" etiqueta="Contenido" error={errorDe(error, 'contenido')}>
            <Form.Control as="textarea" rows={8} value={contenido} onChange={(e) => setContenido(e.target.value)} maxLength={10000} />
          </Campo>
          <Campo id="noticia-imagen" etiqueta="Imagen (opcional)" error={errorDe(error, 'imagen')} ayuda={noticia.imagen ? 'Si elige una, reemplaza la actual.' : 'JPG, PNG o WebP de hasta 5 MB.'}>
            <Form.Control type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImagen(e.target.files[0] ?? null)} />
          </Campo>
          {noticia.imagen && !imagen && <Form.Check id="noticia-quitar" className="mb-2" label="Quitar la imagen actual" checked={quitarImagen} onChange={(e) => setQuitarImagen(e.target.checked)} />}
          <Form.Check id="noticia-publicada" label="Publicada" checked={publicada} onChange={(e) => setPublicada(e.target.checked)} />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onCerrar}>Cancelar</Button>
          <Button type="submit" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
