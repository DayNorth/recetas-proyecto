import { useState } from 'react'
import { Button, Card, Col, Form, Row } from 'react-bootstrap'
import api from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useAvisos } from '../components/Avisos.jsx'
import Campo, { errorDe } from '../components/Campo.jsx'
import { urlArchivo } from '../utils/archivos.js'

export default function Perfil() {
  const { usuario, setUsuario } = useAuth()
  const avisar = useAvisos()
  const [formulario, setFormulario] = useState({
    nombre: usuario.nombre,
    apellidos: usuario.apellidos,
    descripcion: usuario.descripcion ?? '',
  })
  const [error, setError] = useState(null)
  const [foto, setFoto] = useState(null)

  function cambiar(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value })
  }

  async function guardarDatos(evento) {
    evento.preventDefault()
    setError(null)
    try {
      const respuesta = await api.put('/perfil', {
        ...formulario,
        descripcion: formulario.descripcion || null,
      })
      setUsuario(respuesta.data)
      avisar('Perfil actualizado.')
    } catch (err) {
      setError(err)
    }
  }

  async function subirFoto(evento) {
    evento.preventDefault()
    const datos = new FormData()
    datos.append('foto', foto)
    try {
      const respuesta = await api.post('/perfil/foto', datos)
      setUsuario(respuesta.data)
      setFoto(null)
      evento.target.reset()
      avisar('Foto actualizada.')
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  return (
    <>
      <h1 className="h3 mb-3">Mi perfil</h1>
      <Row className="g-4">
        <Col md={4} xl={3}>
          <Card>
            <Card.Body className="text-center">
              {usuario.fotoPerfil ? (
                <img
                  src={urlArchivo(usuario.fotoPerfil)}
                  alt="Foto de perfil"
                  className="rounded-circle foto-perfil mb-3"
                />
              ) : (
                <div className="foto-perfil rounded-circle bg-secondary-subtle d-inline-flex align-items-center justify-content-center mb-3">
                  👤
                </div>
              )}
              <Form onSubmit={subirFoto}>
                <Form.Control
                  type="file"
                  size="sm"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Foto de perfil"
                  onChange={(e) => setFoto(e.target.files[0])}
                />
                <Button type="submit" size="sm" className="mt-2" disabled={!foto}>
                  Cambiar foto
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8} xl={9}>
          <Form onSubmit={guardarDatos} noValidate>
            <Campo id="correo" etiqueta="Correo" ayuda="El correo no se puede cambiar.">
              <Form.Control value={usuario.correo} disabled />
            </Campo>
            <Row>
              <Col md={6}>
                <Campo id="nombre" etiqueta="Nombre" error={errorDe(error, 'nombre')}>
                  <Form.Control name="nombre" value={formulario.nombre} onChange={cambiar} />
                </Campo>
              </Col>
              <Col md={6}>
                <Campo id="apellidos" etiqueta="Apellidos" error={errorDe(error, 'apellidos')}>
                  <Form.Control name="apellidos" value={formulario.apellidos} onChange={cambiar} />
                </Campo>
              </Col>
            </Row>
            <Campo id="descripcion" etiqueta="Acerca de mí" error={errorDe(error, 'descripcion')}>
              <Form.Control
                as="textarea"
                rows={3}
                name="descripcion"
                value={formulario.descripcion}
                onChange={cambiar}
              />
            </Campo>
            <Button type="submit">Guardar cambios</Button>
          </Form>
        </Col>
      </Row>
    </>
  )
}
