import { Form } from 'react-bootstrap'

// Busca el mensaje de error de un campo en la respuesta del API.
// Se compara en minúsculas porque el API responde "Nombre" y el formulario usa "nombre".
// Con "ingredientes[0]" devuelve el primer error de esa fila (por ejemplo "ingredientes[0].cantidad").
export function errorDe(error, campo) {
  if (!error?.errores) return undefined
  const buscado = campo.toLowerCase()
  for (const clave in error.errores) {
    if (clave.toLowerCase().startsWith(buscado)) {
      return error.errores[clave][0]
    }
  }
  return undefined
}

export default function Campo({ id, etiqueta, error, ayuda, children }) {
  return (
    <Form.Group className="mb-3" controlId={id}>
      {etiqueta && <Form.Label>{etiqueta}</Form.Label>}
      {children}
      {ayuda && !error && <Form.Text muted>{ayuda}</Form.Text>}
      {error && <div className="text-danger small mt-1">{error}</div>}
    </Form.Group>
  )
}
