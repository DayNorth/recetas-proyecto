import { Dropdown } from 'react-bootstrap'
import api from '../../api/api.js'
import { useCarga } from '../../hooks/useCarga.js'
import { useAvisos } from '../Avisos.jsx'

const ICONOS = {
  facebook: 'bi-facebook text-primary',
  whatsapp: 'bi-whatsapp text-success',
  x: 'bi-twitter-x text-dark',
  instagram: 'bi-instagram text-danger',
}

export default function Compartir({ recetaId }) {
  const avisar = useAvisos()
  const { datos: redes } = useCarga('/redes-sociales')

  async function compartir(red) {
    try {
      const respuesta = await api.post(`/recetas/${recetaId}/compartir`, { redId: red.redId })
      // Si la red no acepta enlaces (Instagram), se copia la URL para pegarla a mano.
      if (respuesta.data.enlace) {
        window.open(respuesta.data.enlace, '_blank')
      } else {
        await navigator.clipboard.writeText(respuesta.data.url)
        avisar('Enlace copiado: péguelo en la red social.')
      }
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  return (
    <Dropdown>
      <Dropdown.Toggle variant="light" className="border text-success">
        <i className="bi bi-share me-1" aria-hidden="true" />
        Compartir
      </Dropdown.Toggle>
      <Dropdown.Menu className="shadow-sm">
        <Dropdown.Header>Compartir en</Dropdown.Header>
        {redes?.map((red) => (
          <Dropdown.Item
            key={red.redId}
            onClick={() => compartir(red)}
            className="d-flex align-items-center gap-2 py-2"
          >
            <i
              className={`bi ${ICONOS[red.nombre.toLowerCase()] ?? 'bi-link-45deg'}`}
              aria-hidden="true"
            />
            {red.nombre}
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  )
}
