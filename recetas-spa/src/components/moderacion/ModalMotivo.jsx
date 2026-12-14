import { useState } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'
import { useAvisos } from '../Avisos.jsx'

// onConfirmar(motivo) hace la acción; si falla, la ventana queda abierta con lo escrito.
export default function ModalMotivo({
  abierto,
  titulo,
  textoBoton,
  variante,
  onCerrar,
  onConfirmar,
  children,
}) {
  const avisar = useAvisos()
  const [motivo, setMotivo] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(evento) {
    evento.preventDefault()
    setEnviando(true)
    try {
      await onConfirmar(motivo.trim())
      setMotivo('')
    } catch (error) {
      avisar(error.message, 'danger')
    }
    setEnviando(false)
  }

  return (
    <Modal show={abierto} onHide={onCerrar} centered>
      <Form onSubmit={enviar}>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{titulo}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>{children}</p>
          <Form.Group controlId="motivo-moderacion">
            <Form.Label>Motivo</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              maxLength={500}
              required
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit" variant={variante} disabled={enviando || !motivo.trim()}>
            {textoBoton}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
