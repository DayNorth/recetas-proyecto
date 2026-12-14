import { useState } from 'react'
import { Form } from 'react-bootstrap'

export function ControlPassword({ value, onChange, autoComplete, ...resto }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="auth-linea">
      <Form.Control
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        required
        {...resto}
      />
      <button
        type="button"
        className="auth-mostrar"
        onClick={() => setVisible(!visible)}
        aria-pressed={visible}
      >
        {visible ? 'Ocultar' : 'Mostrar'}
      </button>
    </div>
  )
}

export default function PantallaAuth({ etiqueta, titulo, subtitulo, children, pie }) {
  return (
    <div className="auth-pantalla">
      <figure className="auth-foto d-none d-md-block">
        <img
          src="/images/auth-pan.jpg"
          alt="Manos enharinando una masa de pan sobre una mesa de madera"
        />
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
