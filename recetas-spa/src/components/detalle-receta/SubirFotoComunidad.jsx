import { useState } from 'react'
import { Form } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useAvisos } from '../Avisos.jsx'

export default function SubirFotoComunidad({ recetaId, onSubida }) {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const [enviando, setEnviando] = useState(false)

  async function subir(evento) {
    const archivo = evento.target.files[0]
    evento.target.value = ''
    if (!archivo) return

    const formulario = new FormData()
    formulario.append('archivo', archivo)

    setEnviando(true)
    try {
      const respuesta = await api.post(`/recetas/${recetaId}/fotos-comunidad`, formulario)
      onSubida(respuesta.data)
      avisar('¡Gracias por compartir su foto!')
    } catch (error) {
      avisar(error.message, 'danger')
    }
    setEnviando(false)
  }

  if (!usuario) return null

  return (
    <Form.Label className="btn btn-light border text-success mb-0">
      <i className="bi bi-camera me-1" aria-hidden="true" />
      {enviando ? 'Subiendo…' : 'Subir foto'}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="d-none"
        onChange={subir}
        disabled={enviando}
      />
    </Form.Label>
  )
}
