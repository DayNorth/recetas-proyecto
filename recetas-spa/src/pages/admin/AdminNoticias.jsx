import { useState } from 'react'
import { Badge, Button, Form, Modal, Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import api from '../../api/api.js'
import { useAvisos } from '../../components/Avisos.jsx'
import Campo, { errorDe } from '../../components/Campo.jsx'
import Cargando, { ErrorCarga } from '../../components/Cargando.jsx'
import Paginacion from '../../components/Paginacion.jsx'
import { useCarga } from '../../hooks/useCarga.js'
import { formatearFecha } from '../../utils/formato.js'

export default function AdminNoticias() {
  const avisar = useAvisos()
  const [pagina, setPagina] = useState(1)
  // null: el formulario está cerrado. {}: noticia nueva. Una noticia: se está editando.
  const [editando, setEditando] = useState(null)
  const { datos, cargando, error, recargar } = useCarga('/noticias', {
    incluirNoPublicadas: true,
    pagina,
    tamano: 20,
  })

  async function alternarPublicada(noticia) {
    try {
      if (noticia.publicada) {
        await api.delete(`/noticias/${noticia.noticiaId}`)
      } else {
        const formulario = new FormData()
        formulario.append('titulo', noticia.titulo)
        formulario.append('contenido', noticia.contenido)
        formulario.append('publicada', true)
        await api.put(`/noticias/${noticia.noticiaId}`, formulario)
      }
      avisar(noticia.publicada ? 'Noticia despublicada.' : 'Noticia publicada.')
      recargar()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  function noticiaGuardada() {
    setEditando(null)
    recargar()
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Noticias</h1>
        <Button onClick={() => setEditando({})}>Nueva noticia</Button>
      </div>

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos?.items.length === 0 && <p className="text-muted">Aún no hay noticias.</p>}

      {datos?.items.length > 0 && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead>
              <tr>
                <th>Título</th>
                <th>Fecha</th>
                <th>Autor</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {datos.items.map((noticia) => (
                <tr key={noticia.noticiaId}>
                  <td>
                    <Link to={`/noticias/${noticia.noticiaId}`}>{noticia.titulo}</Link>
                  </td>
                  <td className="text-nowrap">{formatearFecha(noticia.fechaPublicacion)}</td>
                  <td>{noticia.autor}</td>
                  <td>
                    <Badge bg={noticia.publicada ? 'success' : 'secondary'}>
                      {noticia.publicada ? 'Publicada' : 'Sin publicar'}
                    </Badge>
                  </td>
                  <td className="text-end text-nowrap">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="me-1"
                      onClick={() => setEditando(noticia)}
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant={noticia.publicada ? 'outline-danger' : 'outline-success'}
                      onClick={() => alternarPublicada(noticia)}
                    >
                      {noticia.publicada ? 'Despublicar' : 'Publicar'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {datos && (
        <Paginacion
          pagina={pagina}
          tamano={datos.tamano}
          total={datos.total}
          onCambio={setPagina}
        />
      )}

      {editando && (
        <FormularioNoticia
          noticia={editando}
          onCerrar={() => setEditando(null)}
          onGuardada={noticiaGuardada}
        />
      )}
    </>
  )
}

// Las noticias se envían como FormData porque pueden llevar una imagen.
function FormularioNoticia({ noticia, onCerrar, onGuardada }) {
  const avisar = useAvisos()
  const esNueva = !noticia.noticiaId
  const [titulo, setTitulo] = useState(noticia.titulo ?? '')
  const [contenido, setContenido] = useState(noticia.contenido ?? '')
  const [publicada, setPublicada] = useState(noticia.publicada ?? true)
  const [imagen, setImagen] = useState(null)
  const [quitarImagen, setQuitarImagen] = useState(false)
  const [error, setError] = useState(null)

  async function guardar(evento) {
    evento.preventDefault()
    const formulario = new FormData()
    formulario.append('titulo', titulo.trim())
    formulario.append('contenido', contenido.trim())
    formulario.append('publicada', publicada)
    formulario.append('quitarImagen', quitarImagen)
    if (imagen) {
      formulario.append('imagen', imagen)
    }

    try {
      if (esNueva) {
        await api.post('/noticias', formulario)
      } else {
        await api.put(`/noticias/${noticia.noticiaId}`, formulario)
      }
      avisar('Noticia guardada.')
      onGuardada()
    } catch (err) {
      setError(err)
    }
  }

  return (
    <Modal show onHide={onCerrar} size="lg">
      <Form onSubmit={guardar} noValidate>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{esNueva ? 'Nueva noticia' : 'Editar noticia'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Campo id="noticia-titulo" etiqueta="Título" error={errorDe(error, 'titulo')}>
            <Form.Control value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          </Campo>
          <Campo id="noticia-contenido" etiqueta="Contenido" error={errorDe(error, 'contenido')}>
            <Form.Control
              as="textarea"
              rows={8}
              value={contenido}
              onChange={(e) => setContenido(e.target.value)}
            />
          </Campo>
          <Campo
            id="noticia-imagen"
            etiqueta="Imagen (opcional)"
            error={errorDe(error, 'imagen')}
            ayuda="JPG, PNG o WebP de hasta 5 MB."
          >
            <Form.Control
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setImagen(e.target.files[0] ?? null)}
            />
          </Campo>
          {noticia.imagen && (
            <Form.Check
              id="noticia-quitar"
              className="mb-2"
              label="Quitar la imagen actual"
              checked={quitarImagen}
              onChange={(e) => setQuitarImagen(e.target.checked)}
            />
          )}
          <Form.Check
            id="noticia-publicada"
            label="Publicada"
            checked={publicada}
            onChange={(e) => setPublicada(e.target.checked)}
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit">Guardar</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
