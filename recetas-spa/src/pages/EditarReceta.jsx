import { useState } from 'react'
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import api from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useAvisos } from '../components/Avisos.jsx'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import FormularioReceta, {
  formularioAReceta,
  recetaAFormulario,
} from '../components/FormularioReceta.jsx'
import { useCarga } from '../hooks/useCarga.js'
import { urlArchivo } from '../utils/archivos.js'

export default function EditarReceta() {
  const { id } = useParams()
  const { usuario } = useAuth()
  const navegar = useNavigate()
  const avisar = useAvisos()
  const { datos: receta, cargando, error } = useCarga(`/recetas/${id}`)

  if (cargando) return <Cargando />
  if (error) return <ErrorCarga error={error} />
  if (receta.autor.usuarioId !== usuario.usuarioId) return <Navigate to="/sin-permiso" replace />

  async function guardar(formulario) {
    await api.put(`/recetas/${id}`, formularioAReceta(formulario))
    avisar('Cambios guardados.')
    navegar(`/recetas/${id}`)
  }

  async function desactivar() {
    if (!window.confirm('¿Desactivar la receta? Dejará de verse en el catálogo.')) return
    try {
      await api.delete(`/recetas/${id}`)
      avisar('Receta desactivada.')
      navegar('/mis-recetas')
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Editar receta</h1>
        {receta.estado === 'PUBLICADA' && (
          <Button variant="outline-danger" onClick={desactivar}>
            Desactivar
          </Button>
        )}
      </div>
      {receta.estado === 'MODERADA' && (
        <Alert variant="danger">Esta receta fue moderada por un administrador.</Alert>
      )}
      <FormularioReceta
        valoresIniciales={recetaAFormulario(receta)}
        textoBoton="Guardar cambios"
        onGuardar={guardar}
      />
      <hr className="my-4" />
      <ArchivosDeLaReceta recetaId={id} />
    </>
  )
}

// Imágenes, documentos y videos de la receta. Tiene su propia carga
// para no perder lo escrito en el formulario al agregar o borrar archivos.
function ArchivosDeLaReceta({ recetaId }) {
  const avisar = useAvisos()
  const { datos: receta, recargar } = useCarga(`/recetas/${recetaId}`)
  const [archivo, setArchivo] = useState(null)
  const [video, setVideo] = useState('')
  const [descripcion, setDescripcion] = useState('')

  // Solo los archivos del autor; las fotos de la comunidad se manejan en el detalle.
  const archivos = receta ? receta.multimedia.filter((m) => !m.subidaPorId) : []

  async function agregar(evento) {
    evento.preventDefault()
    const datos = new FormData()
    if (archivo) {
      datos.append('archivo', archivo)
    } else {
      datos.append('url', video.trim())
    }
    if (descripcion.trim()) {
      datos.append('descripcion', descripcion.trim())
    }
    try {
      await api.post(`/recetas/${recetaId}/multimedia`, datos)
      avisar('Archivo agregado.')
      setArchivo(null)
      setVideo('')
      setDescripcion('')
      evento.target.reset()
      recargar()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  async function hacerPortada(multimediaId) {
    try {
      await api.put(`/recetas/${recetaId}/multimedia/${multimediaId}/portada`)
      avisar('Portada actualizada.')
      recargar()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  async function borrar(multimediaId) {
    if (!window.confirm('¿Borrar este archivo?')) return
    try {
      await api.delete(`/recetas/${recetaId}/multimedia/${multimediaId}`)
      avisar('Archivo borrado.')
      recargar()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  return (
    <section className="bg-white rounded-4 shadow-sm p-4">
      <h2 className="h5">Imágenes, documentos y videos</h2>
      {archivos.length === 0 && <p className="text-muted">Aún no hay archivos (máximo 10).</p>}

      <Row className="g-4">
        <Col xl={8}>
          <div className="d-flex flex-wrap gap-3">
            {archivos.map((m) => (
              <Card key={m.multimediaId} className="tarjeta-multimedia">
                {m.tipo === 'IMAGEN' && (
                  <Card.Img
                    variant="top"
                    src={urlArchivo(m.ruta)}
                    alt=""
                    className="miniatura-card"
                  />
                )}
                <Card.Body className="p-2 small">
                  <div>{m.esPortada ? '⭐ Portada' : m.tipo}</div>
                  {m.descripcion && <div className="text-muted text-truncate">{m.descripcion}</div>}
                  <div className="d-flex gap-1 mt-1">
                    {m.tipo === 'IMAGEN' && !m.esPortada && (
                      <Button
                        size="sm"
                        variant="outline-primary"
                        onClick={() => hacerPortada(m.multimediaId)}
                      >
                        Portada
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => borrar(m.multimediaId)}
                    >
                      Borrar
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            ))}
          </div>
        </Col>

        <Col xl={4}>
          <Form onSubmit={agregar}>
            <h3 className="h6">Agregar</h3>
            <Form.Group className="mb-2" controlId="mm-archivo">
              <Form.Label>Imagen (JPG, PNG, WebP) o PDF</Form.Label>
              <Form.Control
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(e) => setArchivo(e.target.files[0] ?? null)}
              />
            </Form.Group>
            <Form.Group className="mb-2" controlId="mm-video">
              <Form.Label>…o enlace de YouTube</Form.Label>
              <Form.Control
                value={video}
                disabled={archivo !== null}
                placeholder="https://www.youtube.com/watch?v=…"
                onChange={(e) => setVideo(e.target.value)}
              />
            </Form.Group>
            <Form.Group className="mb-2" controlId="mm-descripcion">
              <Form.Label>Descripción (opcional)</Form.Label>
              <Form.Control value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
            </Form.Group>
            <Button type="submit" disabled={!archivo && !video.trim()}>
              Agregar
            </Button>
          </Form>
        </Col>
      </Row>
    </section>
  )
}
