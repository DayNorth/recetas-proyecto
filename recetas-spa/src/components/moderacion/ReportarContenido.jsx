import { useState } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useAvisos } from '../Avisos.jsx'
import { MOTIVOS } from './motivos.js'

// Recibe solo uno de los tres ids: recetaId, comentarioId o respuestaId.
export default function ReportarContenido({ recetaId, comentarioId, respuestaId }) {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('INCORRECTO')
  const [descripcion, setDescripcion] = useState('')
  const [enviando, setEnviando] = useState(false)

  let texto = 'Reportar respuesta'
  if (recetaId) texto = 'Reportar receta'
  if (comentarioId) texto = 'Reportar comentario'

  async function enviar(evento) {
    evento.preventDefault()
    setEnviando(true)
    try {
      await api.post('/reportes-contenido', {
        recetaId,
        comentarioId,
        respuestaId,
        motivo,
        descripcion: descripcion.trim() || null,
      })
      avisar('Gracias: un administrador revisará su reporte.')
      setAbierto(false)
      setDescripcion('')
    } catch (error) {
      avisar(error.message, 'danger')
    }
    setEnviando(false)
  }

  if (!usuario) return null

  return (
    <>
      <button
        type="button"
        className="btn btn-link btn-sm p-0 text-muted"
        onClick={() => setAbierto(true)}
      >
        <i className="bi bi-flag me-1" aria-hidden="true" />
        {texto}
      </button>

      <Modal show={abierto} onHide={() => setAbierto(false)} centered>
        <Form onSubmit={enviar}>
          <Modal.Header closeButton>
            <Modal.Title className="h5">{texto}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="reporte-motivo">
              <Form.Label>Motivo</Form.Label>
              <Form.Select value={motivo} onChange={(e) => setMotivo(e.target.value)}>
                {MOTIVOS.map((m) => (
                  <option key={m.valor} value={m.valor}>
                    {m.texto}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group controlId="reporte-detalle">
              <Form.Label>Detalle (opcional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                maxLength={500}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="danger" disabled={enviando}>
              {enviando ? 'Enviando…' : 'Enviar reporte'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  )
}
