import { useState } from 'react'
import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Campo, { errorDe } from '../components/Campo.jsx'
import PantallaAuth, { ControlPassword } from '../components/PantallaAuth.jsx'

export default function Registro() {
  const { iniciarSesion } = useAuth()
  const navegar = useNavigate()
  const [formulario, setFormulario] = useState({
    nombre: '',
    apellidos: '',
    correo: '',
    password: '',
    confirmacionPassword: '',
  })
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  // Actualiza un solo campo del formulario usando el atributo "name" del input.
  function cambiar(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value })
  }

  async function enviar(evento) {
    evento.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await api.post('/auth/registro', formulario)
      await iniciarSesion(formulario.correo, formulario.password)
      navegar('/', { replace: true })
    } catch (err) {
      setError(err)
      setEnviando(false)
    }
  }

  return (
    <PantallaAuth
      etiqueta="Nº 02 · Registro"
      titulo="Abra su recetario."
      subtitulo="Cree su cuenta para guardar, cocinar y compartir sus propias recetas."
      pie={
        <>
          ¿Ya tiene cuenta? <Link to="/login">Inicie sesión</Link>
        </>
      }
    >
      {error && (
        <Alert variant="danger" className="auth-alerta">
          {error.message}
        </Alert>
      )}
      <Form onSubmit={enviar} noValidate>
        <Row className="gx-3">
          <Col sm={6}>
            <Campo id="nombre" etiqueta="Nombre" error={errorDe(error, 'nombre')}>
              <Form.Control name="nombre" value={formulario.nombre} onChange={cambiar} />
            </Campo>
          </Col>
          <Col sm={6}>
            <Campo id="apellidos" etiqueta="Apellidos" error={errorDe(error, 'apellidos')}>
              <Form.Control name="apellidos" value={formulario.apellidos} onChange={cambiar} />
            </Campo>
          </Col>
        </Row>
        <Campo id="correo" etiqueta="Correo electrónico" error={errorDe(error, 'correo')}>
          <Form.Control type="email" name="correo" value={formulario.correo} onChange={cambiar} />
        </Campo>
        <Campo
          id="password"
          etiqueta="Contraseña"
          error={errorDe(error, 'password')}
          ayuda="Mínimo 8 caracteres, con una letra y un número."
        >
          <ControlPassword
            name="password"
            autoComplete="new-password"
            value={formulario.password}
            onChange={cambiar}
          />
        </Campo>
        <Campo
          id="confirmacionPassword"
          etiqueta="Confirmar contraseña"
          error={errorDe(error, 'confirmacionPassword')}
        >
          <ControlPassword
            name="confirmacionPassword"
            autoComplete="new-password"
            value={formulario.confirmacionPassword}
            onChange={cambiar}
          />
        </Campo>
        <Button type="submit" className="auth-enviar w-100" disabled={enviando}>
          {enviando ? 'Creando…' : 'Crear mi cuenta'}
        </Button>
      </Form>
    </PantallaAuth>
  )
}
