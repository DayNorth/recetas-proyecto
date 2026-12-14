import { Button } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAvisos } from '../Avisos.jsx'

export default function BotonVerificar({ recetaId, verificada, onCambio }) {
  const avisar = useAvisos()

  async function alternar() {
    try {
      const url = `/moderacion/recetas/${recetaId}/verificada`
      const respuesta = verificada ? await api.delete(url) : await api.put(url)
      onCambio(respuesta.data.verificada)
      avisar(respuesta.data.verificada ? 'Receta verificada.' : 'Se quitó el sello de verificada.')
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  return (
    <Button variant="light" className="border" onClick={alternar} aria-pressed={verificada}>
      <i
        className={`bi ${verificada ? 'bi-patch-check-fill text-success' : 'bi-patch-check'} me-1`}
        aria-hidden="true"
      />
      {verificada ? 'Verificada' : 'Verificar'}
    </Button>
  )
}
