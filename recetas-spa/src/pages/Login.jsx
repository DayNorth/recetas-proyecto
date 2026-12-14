import { useState } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext.jsx'
import Campo, { errorDe } from '../components/Campo.jsx'
import PantallaAuth, { ControlPassword } from '../components/PantallaAuth.jsx'

export default function Login() {
  const { iniciarSesion } = useAuth()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  // Si llegó aquí desde una página protegida, vuelve a ella al iniciar sesión.
  const paginaAnterior = ubicacion.state?.desde ?? '/'

  async function enviar(evento) {
    evento.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await iniciarSesion(correo.trim(), password)
      navegar(paginaAnterior, { replace: true })
    } catch (err) {
      setError(err)
      setEnviando(false)
    }
  }

  return (
    <PantallaAuth
      etiqueta="Nº 01 · Acceso"
      titulo="Bienvenido de vuelta a la cocina."
      subtitulo="Ingrese para guardar sus recetas, calificar y cocinar paso a paso."
      pie={
        <>
          ¿Primera vez aquí? <Link to="/registro">Cree su cuenta</Link>
        </>
      }
    >
      {error && (
        <Alert variant="danger" className="auth-alerta">
          {error.message}
        </Alert>
      )}
      <Form onSubmit={enviar} noValidate>
        <Campo id="correo" etiqueta="Correo electrónico" error={errorDe(error, 'correo')}>
          <Form.Control
            type="email"
            autoComplete="email"
            placeholder="usuario@correo.com"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
        </Campo>
        <Campo id="password" etiqueta="Contraseña" error={errorDe(error, 'password')}>
          <ControlPassword
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Campo>
        <Button type="submit" className="auth-enviar w-100" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </Button>
      </Form>
    </PantallaAuth>
  )
}
