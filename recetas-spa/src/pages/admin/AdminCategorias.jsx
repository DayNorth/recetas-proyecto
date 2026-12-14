import { useState } from 'react'
import { Alert, Badge, Button, Form, Modal, Table } from 'react-bootstrap'
import api from '../../api/api.js'
import { useAvisos } from '../../components/Avisos.jsx'
import Campo, { errorDe } from '../../components/Campo.jsx'
import Cargando, { ErrorCarga } from '../../components/Cargando.jsx'
import { useCarga } from '../../hooks/useCarga.js'

export default function AdminCategorias() {
  const avisar = useAvisos()
  const { datos: categorias, cargando, error, recargar } = useCarga('/admin/categorias')
  // null: el formulario está cerrado. {}: categoría nueva. Una categoría: se está editando.
  const [editando, setEditando] = useState(null)

  async function alternarEstado(categoria) {
    try {
      await api.put(`/admin/categorias/${categoria.categoriaId}/estado`, {
        activo: !categoria.activo,
      })
      avisar(categoria.activo ? 'Categoría desactivada.' : 'Categoría activada.')
      recargar()
    } catch (err) {
      avisar(err.message, 'danger')
    }
  }

  function categoriaGuardada() {
    setEditando(null)
    recargar()
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 mb-0">Categorías</h1>
        <Button onClick={() => setEditando({})}>Nueva categoría</Button>
      </div>
      <Alert variant="light" className="border small">
        Desactivar una categoría no toca sus recetas; solo impide publicar nuevas en ella.
      </Alert>

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}

      {categorias && (
        <div className="table-responsive">
          <Table hover className="align-middle">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th className="text-end">Recetas</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((categoria) => (
                <tr key={categoria.categoriaId}>
                  <td>{categoria.nombre}</td>
                  <td className="text-muted">{categoria.descripcion}</td>
                  <td className="text-end">{categoria.totalRecetas}</td>
                  <td>
                    <Badge bg={categoria.activo ? 'success' : 'secondary'}>
                      {categoria.activo ? 'Activa' : 'Inactiva'}
                    </Badge>
                  </td>
                  <td className="text-end text-nowrap">
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="me-1"
                      onClick={() => setEditando(categoria)}
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant={categoria.activo ? 'outline-danger' : 'outline-success'}
                      onClick={() => alternarEstado(categoria)}
                    >
                      {categoria.activo ? 'Desactivar' : 'Activar'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}

      {editando && (
        <FormularioCategoria
          categoria={editando}
          onCerrar={() => setEditando(null)}
          onGuardada={categoriaGuardada}
        />
      )}
    </>
  )
}

function FormularioCategoria({ categoria, onCerrar, onGuardada }) {
  const avisar = useAvisos()
  const esNueva = !categoria.categoriaId
  const [nombre, setNombre] = useState(categoria.nombre ?? '')
  const [descripcion, setDescripcion] = useState(categoria.descripcion ?? '')
  const [error, setError] = useState(null)

  async function guardar(evento) {
    evento.preventDefault()
    const datos = { nombre: nombre.trim(), descripcion: descripcion.trim() || null }
    try {
      if (esNueva) {
        await api.post('/admin/categorias', datos)
      } else {
        await api.put(`/admin/categorias/${categoria.categoriaId}`, datos)
      }
      avisar('Categoría guardada.')
      onGuardada()
    } catch (err) {
      setError(err)
    }
  }

  return (
    <Modal show onHide={onCerrar}>
      <Form onSubmit={guardar} noValidate>
        <Modal.Header closeButton>
          <Modal.Title>{esNueva ? 'Nueva categoría' : 'Editar categoría'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Campo id="cat-nombre" etiqueta="Nombre" error={errorDe(error, 'nombre')}>
            <Form.Control value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </Campo>
          <Campo
            id="cat-desc"
            etiqueta="Descripción (opcional)"
            error={errorDe(error, 'descripcion')}
          >
            <Form.Control value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
          </Campo>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button type="submit">Guardar</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}
