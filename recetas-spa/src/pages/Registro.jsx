import { useState } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import Campo, { errorDe } from '../components/Campo.jsx'
import PantallaAuth, { ControlPassword } from '../components/PantallaAuth.jsx'

const VACIO = { nombre: '', apellidos: '', correo: '', password: '', confirmacionPassword: '' }

// S-06 Registro (AU-01): crea la cuenta y entra de una vez.
export default function Registro() {
  const { entrar } = useAuth()
  const navegar = useNavigate()
  const [f, setF] = useState(VACIO)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const cambiar = (campo) => (e) => setF({ ...f, [campo]: e.target.value })

  const enviar = async (e) => {
    e.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await api.post('/api/auth/registro', { ...f, correo: f.correo.trim() })
      await entrar(f.correo.trim(), f.password)
      navegar('/', { replace: true })
    } catch (err) {
      setError(err)
      setEnviando(false)
    }
  }

  const campo = (id, etiqueta, tipo = 'text', auto) => (
    <Campo id={id} etiqueta={etiqueta} error={errorDe(error, id)}>
      <Form.Control type={tipo} autoComplete={auto} value={f[id]} onChange={cambiar(id)} required />
    </Campo>
  )

  return (
    <PantallaAuth etiqueta="Nº 02 · Registro" titulo="Abra su recetario."
      subtitulo="Cree su cuenta para guardar, cocinar y compartir sus propias recetas."
      pie={<>¿Ya tiene cuenta? <Link to="/login">Inicie sesión</Link></>}>
        {error && !Object.keys(error.errores).length && <Alert variant="danger" className="auth-alerta">{error.message}</Alert>}
        <Form onSubmit={enviar} noValidate>
          <div className="row gx-3">
            <div className="col-sm-6">{campo('nombre', 'Nombre', 'text', 'given-name')}</div>
            <div className="col-sm-6">{campo('apellidos', 'Apellidos', 'text', 'family-name')}</div>
          </div>
          {campo('correo', 'Correo electrónico', 'email', 'email')}
          <Campo id="password" etiqueta="Contraseña" error={errorDe(error, 'password')} ayuda="Mínimo 8 caracteres, con una letra y un número.">
            <ControlPassword autoComplete="new-password" value={f.password} onChange={cambiar('password')} />
          </Campo>
          <Campo id="confirmacionPassword" etiqueta="Confirmar contraseña" error={errorDe(error, 'confirmacionPassword')}>
            <ControlPassword autoComplete="new-password" value={f.confirmacionPassword} onChange={cambiar('confirmacionPassword')} />
          </Campo>
          <Button type="submit" className="auth-enviar w-100" disabled={enviando}>
            {enviando ? 'Creando…' : 'Crear mi cuenta'}
          </Button>
        </Form>
    </PantallaAuth>
  )
}
