import { useEffect, useId, useState } from 'react'
import { Form } from 'react-bootstrap'
import api from '../api/api.js'

// Campo de texto que sugiere ingredientes mientras se escribe (usa <datalist> de HTML).
// Cuando el texto coincide con una sugerencia, llama a onSeleccion(ingrediente).
export default function InputIngrediente({ valor, onCambio, onSeleccion, ...props }) {
  const idLista = useId()
  const [sugerencias, setSugerencias] = useState([])

  useEffect(() => {
    if (valor.trim().length < 2) {
      setSugerencias([])
      return
    }
    const temporizador = setTimeout(async () => {
      try {
        const respuesta = await api.get('/ingredientes', { params: { q: valor.trim() } })
        setSugerencias(respuesta.data)
      } catch {
        setSugerencias([])
      }
    }, 250)
    return () => clearTimeout(temporizador)
  }, [valor])

  function cambiar(evento) {
    const texto = evento.target.value
    onCambio(texto)

    const encontrada = sugerencias.find((s) => s.nombre.toLowerCase() === texto.toLowerCase())
    if (encontrada && onSeleccion) onSeleccion(encontrada)
  }

  return (
    <div className="position-relative">
      <i
        className="bi bi-basket position-absolute top-50 start-0 translate-middle-y ms-1 text-success z-2"
        aria-hidden="true"
      />
      <Form.Control
        value={valor}
        onChange={cambiar}
        list={idLista}
        autoComplete="off"
        className="border-0 shadow-none rounded-pill ps-4"
        {...props}
      />
      <datalist id={idLista}>
        {sugerencias.map((s) => (
          <option key={s.ingredienteId} value={s.nombre} />
        ))}
      </datalist>
    </div>
  )
}
