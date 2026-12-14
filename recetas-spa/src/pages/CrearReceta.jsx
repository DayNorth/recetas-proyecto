import { useNavigate } from 'react-router-dom'
import api from '../api/api.js'
import { useAvisos } from '../components/Avisos.jsx'
import FormularioReceta, {
  formularioAReceta,
  RECETA_VACIA,
} from '../components/FormularioReceta.jsx'

export default function CrearReceta() {
  const navegar = useNavigate()
  const avisar = useAvisos()

  // La receta y su imagen se envían juntas como formulario multipart.
  async function guardar(formulario, imagen) {
    const datos = new FormData()
    datos.append('datos', JSON.stringify(formularioAReceta(formulario)))
    if (imagen) {
      datos.append('imagen', imagen)
    }
    const respuesta = await api.post('/recetas', datos)
    avisar('Receta creada.')
    navegar(`/recetas/${respuesta.data.recetaId}`)
  }

  return (
    <>
      <h1 className="h3 mb-3">Crear receta</h1>
      <FormularioReceta
        valoresIniciales={RECETA_VACIA}
        conImagen
        textoBoton="Crear receta"
        onGuardar={guardar}
      />
    </>
  )
}
