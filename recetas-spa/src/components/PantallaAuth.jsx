import { useState } from 'react'
import { Form } from 'react-bootstrap'

// Contraseña sobre la misma línea que un botón de texto "Mostrar / Ocultar" (diseño Stitch editorial).
export function ControlPassword({ value, onChange, autoComplete, ...resto }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="auth-linea">
      <Form.Control type={visible ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={onChange} required {...resto} />
      <button type="button" className="auth-mostrar" onClick={() => setVisible(!visible)} aria-pressed={visible}>
        {visible ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}

// Pantalla de login y registro al estilo de una doble página de libro de cocina:
// foto a sangre a la izquierda (solo ≥ md) y el formulario sobre papel a la derecha.
export default function PantallaAuth({ etiqueta, titulo, subtitulo, children, pie }) {
  return (
    <div className="auth-pantalla">
      <figure className="auth-foto d-none d-md-block">
        <img src="/images/auth-pan.jpg" alt="Manos enharinando una masa de pan sobre una mesa de madera" />
        <figcaption>Pan de la casa — receta de la comunidad</figcaption>
      </figure>

      <section className="auth-formulario">
        <div className="auth-bloque">
          {etiqueta && <span className="auth-etiqueta">{etiqueta}</span>}
          <h1 className="auth-titulo">{titulo}</h1>
          {subtitulo && <p className="auth-subtitulo">{subtitulo}</p>}
          {children}
          {pie && <p className="auth-pie">{pie}</p>}
        </div>
        <p className="auth-cita">«La cocina es el corazón de la casa.»</p>
      </section>
    </div>
  )
}
