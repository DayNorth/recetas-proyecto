import { useState } from 'react'
import { Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import api from '../../api/api.js'
import { useAvisos } from '../Avisos.jsx'
import ModalMotivo from '../moderacion/ModalMotivo.jsx'

export default function ModerarReceta({ receta }) {
  const avisar = useAvisos()
  const navegar = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const retirada = receta.estado === 'MODERADA'

  async function confirmar(motivo) {
    if (retirada) {
      await api.post(`/moderacion/recetas/${receta.recetaId}/restaurar`, { motivo })
      avisar('Receta restaurada.')
      navegar(0) // recarga la página
    } else {
      await api.post(`/moderacion/recetas/${receta.recetaId}/retirar`, { motivo })
      avisar('Receta eliminada.')
      navegar('/')
    }
  }

  return (
    <>
      <Button variant={retirada ? 'outline-success' : 'danger'} onClick={() => setAbierto(true)}>
        {retirada ? 'Restaurar' : 'Eliminar'}
      </Button>
      <ModalMotivo
        abierto={abierto}
        titulo={retirada ? 'Restaurar receta' : 'Eliminar receta'}
        textoBoton={retirada ? 'Restaurar' : 'Eliminar'}
        variante={retirada ? 'success' : 'danger'}
        onCerrar={() => setAbierto(false)}
        onConfirmar={confirmar}
      >
        {retirada
          ? 'La receta volverá a verse en el catálogo.'
          : 'La receta dejará de verse en el catálogo. Podrá restaurarla después.'}
      </ModalMotivo>
    </>
  )
}
