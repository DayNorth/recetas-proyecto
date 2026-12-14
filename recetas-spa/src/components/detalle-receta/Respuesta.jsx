import { useState } from 'react'
import { Badge } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { formatearFecha } from '../../utils/formato.js'
import { useAvisos } from '../Avisos.jsx'
import ModalMotivo from '../moderacion/ModalMotivo.jsx'
import ReportarContenido from '../moderacion/ReportarContenido.jsx'

export default function Respuesta({ respuesta, onCambio }) {
  const { usuario, esAdmin } = useAuth()
  const avisar = useAvisos()
  const [retirando, setRetirando] = useState(false)
  const esPropia = usuario?.usuarioId === respuesta.usuarioId

  async function borrar() {
    if (!window.confirm('¿Borrar esta respuesta?')) return
    try {
      await api.delete(`/respuestas/${respuesta.respuestaId}`)
      onCambio()
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  async function retirar(motivo) {
    await api.post(`/moderacion/respuestas/${respuesta.respuestaId}/retirar`, { motivo })
    avisar('Respuesta retirada.')
    setRetirando(false)
    onCambio()
  }

  return (
    <div className="respuesta mt-3 p-3 rounded-3">
      <div className="d-flex flex-wrap align-items-center gap-2 small">
        <strong className="text-success">{respuesta.usuario}</strong>
        {respuesta.esAutorDeLaReceta && (
          <Badge bg="success" pill className="sello-autor">
            Autor
          </Badge>
        )}
        <span className="text-muted">· {formatearFecha(respuesta.fecha)}</span>
      </div>

      <p className="small text-secondary mb-0 mt-1 text-break">{respuesta.texto}</p>

      <div className="d-flex flex-wrap gap-3 mt-2 small no-imprimir">
        {esPropia && (
          <button type="button" className="btn btn-link btn-sm p-0 text-muted" onClick={borrar}>
            Borrar
          </button>
        )}
        {!esPropia && <ReportarContenido respuestaId={respuesta.respuestaId} />}
        {esAdmin && !esPropia && (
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
        titulo="Retirar respuesta"
        textoBoton="Retirar"
        variante="danger"
        onCerrar={() => setRetirando(false)}
        onConfirmar={retirar}
      >
        La respuesta dejará de verse. Podrá restaurarse desde Moderación → Historial.
      </ModalMotivo>
    </div>
  )
}
