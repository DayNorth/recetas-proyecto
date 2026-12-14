import { useState } from 'react'
import { Button } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { useAvisos } from '../Avisos.jsx'

export default function AgregarALista({ receta, porciones }) {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const [enviando, setEnviando] = useState(false)

  async function agregar() {
    if (!usuario) {
      avisar('Inicie sesión para crear listas de compras.', 'warning')
      return
    }
    setEnviando(true)
    try {
      await api.post('/listas', {
        recetaId: receta.recetaId,
        porciones: Math.min(porciones, 100), // el API acepta hasta 100 porciones
        nombre: `Compras: ${receta.titulo}`.slice(0, 80),
      })
      avisar('Lista de compras creada. Puede verla en "Mis listas".')
    } catch (error) {
      avisar(error.message, 'danger')
    }
    setEnviando(false)
  }

  return (
    <Button variant="light" className="border text-success" onClick={agregar} disabled={enviando}>
      <i className="bi bi-cart-plus me-1" aria-hidden="true" />
      Agregar a lista
    </Button>
  )
}
