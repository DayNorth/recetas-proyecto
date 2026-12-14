import { useState } from 'react'
import { Button, Form } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAvisos } from '../Avisos.jsx'
import SelectorCalificacion from './SelectorCalificacion.jsx'

export default function FormularioOpinion({ receta, onGuardada }) {
  const avisar = useAvisos()
  const [calificacion, setCalificacion] = useState(receta.miCalificacion ?? 0)
  const [comentario, setComentario] = useState(receta.miComentario ?? '')
  const [yaOpino, setYaOpino] = useState(
    receta.miCalificacion != null || receta.miComentario != null,
  )
  const [enviando, setEnviando] = useState(false)

  const url = `/recetas/${receta.recetaId}/calificacion`
  const vacio = calificacion === 0 && comentario.trim() === ''

  async function guardar(evento) {
    evento.preventDefault()
    setEnviando(true)
    try {
      await api.put(url, {
        calificacion: calificacion || null,
        comentario: comentario.trim() || null,
      })
      setYaOpino(true)
      avisar('Su opinión se guardó correctamente.')
      onGuardada()
    } catch (error) {
      avisar(error.message, 'danger')
    }
    setEnviando(false)
  }

  async function eliminar() {
    if (!window.confirm('¿Desea eliminar su calificación y comentario?')) return
    setEnviando(true)
    try {
      await api.delete(url)
      setCalificacion(0)
      setComentario('')
      setYaOpino(false)
      avisar('Su opinión fue eliminada.')
      onGuardada()
    } catch (error) {
      avisar(error.message, 'danger')
    }
    setEnviando(false)
  }

  return (
    <Form onSubmit={guardar} className="panel p-4 mb-3 no-imprimir">
      <Form.Group controlId="comentario" className="mb-2">
        <Form.Label className="fw-semibold">¿Preparó esta receta o tiene alguna duda?</Form.Label>
        <Form.Control
          as="textarea"
          rows={3}
          maxLength={500}
          className="opinion-textarea"
          placeholder="Escriba un comentario o pregunta sobre la receta…"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
        />
        <Form.Text className="d-block text-end">{comentario.length}/500</Form.Text>
      </Form.Group>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted">Su calificación:</span>
          <SelectorCalificacion valor={calificacion} onCambio={setCalificacion} />
        </div>

        <div className="d-flex gap-2">
          {yaOpino && (
            <Button variant="outline-danger" disabled={enviando} onClick={eliminar}>
              Eliminar opinión
            </Button>
          )}
          <Button type="submit" variant="success" disabled={enviando || vacio}>
            {yaOpino ? 'Actualizar opinión' : 'Publicar'}
          </Button>
        </div>
      </div>
    </Form>
  )
}
