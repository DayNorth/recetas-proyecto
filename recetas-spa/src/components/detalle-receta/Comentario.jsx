import { useState } from 'react'
import { Button, Form } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { formatearFecha } from '../../utils/formato.js'
import { useAvisos } from '../Avisos.jsx'
import ModalMotivo from '../moderacion/ModalMotivo.jsx'
import ReportarContenido from '../moderacion/ReportarContenido.jsx'
import Respuesta from './Respuesta.jsx'

export default function Comentario({ comentario, onCambio }) {
  const { usuario, esAdmin } = useAuth()
  const avisar = useAvisos()
  const [util, setUtil] = useState({
    activo: comentario.marcadoUtil ?? false,
    total: comentario.totalUtil ?? 0,
  })
  const [respondiendo, setRespondiendo] = useState(false)
  const [respuesta, setRespuesta] = useState('')
  const [retirando, setRetirando] = useState(false)

  const esPropio = usuario?.usuarioId === comentario.usuarioId
  const urlComentario = `/comentarios/${comentario.comentarioId}`

  async function alternarUtil() {
    if (!usuario) {
      avisar('Inicie sesión para marcar comentarios útiles.', 'warning')
      return
    }
    try {
      const url = `${urlComentario}/util`
      const resultado = util.activo ? await api.delete(url) : await api.put(url)
      setUtil(resultado.data)
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  async function responder(evento) {
    evento.preventDefault()
    try {
      await api.post(`${urlComentario}/respuestas`, { texto: respuesta.trim() })
      setRespuesta('')
      setRespondiendo(false)
      onCambio()
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  async function retirar(motivo) {
    await api.post(`/moderacion/comentarios/${comentario.comentarioId}/retirar`, { motivo })
    avisar('Comentario retirado.')
    setRetirando(false)
    onCambio()
  }

  return (
    <article className="panel p-3 p-md-4">
      <div className="d-flex justify-content-between align-items-center gap-2">
        <div className="d-flex align-items-center gap-3">
          <div className="comentario-avatar" aria-hidden="true">
            {comentario.usuario.charAt(0).toUpperCase()}
          </div>
          <div className="lh-sm">
            <strong className="d-block">{comentario.usuario}</strong>
            <span className="text-muted small">{formatearFecha(comentario.fecha)}</span>
          </div>
        </div>
        {comentario.calificacion && (
          <span className="texto-estrella" aria-label={`${comentario.calificacion} de 5 estrellas`}>
            {'★'.repeat(comentario.calificacion)}
          </span>
        )}
      </div>

      <div className="comentario-cuerpo">
        {comentario.comentario && (
          <p className="texto-holgado mb-0 mt-2 text-break text-secondary">
            {comentario.comentario}
          </p>
        )}

        <div className="d-flex flex-wrap gap-3 mt-2 small no-imprimir">
          <button
            type="button"
            className={`btn btn-link btn-sm p-0 text-decoration-none ${util.activo ? 'text-success' : 'text-muted'}`}
            onClick={alternarUtil}
            disabled={esPropio}
            aria-pressed={util.activo}
          >
            <i className="bi bi-hand-thumbs-up me-1" aria-hidden="true" />
            Útil ({util.total})
          </button>
          {usuario && (
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-muted text-decoration-none"
              onClick={() => setRespondiendo(!respondiendo)}
            >
              Responder
            </button>
          )}
          {!esPropio && <ReportarContenido comentarioId={comentario.comentarioId} />}
          {esAdmin && (
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-danger text-decoration-none"
              onClick={() => setRetirando(true)}
            >
              Retirar
            </button>
          )}
        </div>

        <ModalMotivo
          abierto={retirando}
          titulo="Retirar comentario"
          textoBoton="Retirar"
          variante="danger"
          onCerrar={() => setRetirando(false)}
          onConfirmar={retirar}
        >
          El comentario dejará de verse. Podrá restaurarse desde Moderación → Historial.
        </ModalMotivo>

        {comentario.respuestas?.map((r) => (
          <Respuesta key={r.respuestaId} respuesta={r} onCambio={onCambio} />
        ))}

        {respondiendo && (
          <Form onSubmit={responder} className="mt-3 no-imprimir">
            <Form.Control
              as="textarea"
              rows={2}
              maxLength={500}
              placeholder="Escriba su respuesta…"
              aria-label="Su respuesta"
              value={respuesta}
              onChange={(e) => setRespuesta(e.target.value)}
            />
            <div className="d-flex justify-content-end gap-2 mt-2">
              <Button
                size="sm"
                variant="light"
                className="border"
                onClick={() => setRespondiendo(false)}
              >
                Cancelar
              </Button>
              <Button size="sm" type="submit" variant="success" disabled={!respuesta.trim()}>
                Responder
              </Button>
            </div>
          </Form>
        )}
      </div>
    </article>
  )
}
