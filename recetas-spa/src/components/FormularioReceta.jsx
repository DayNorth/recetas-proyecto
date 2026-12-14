import { useState } from 'react'
import { Alert, Button, Col, Form, Row } from 'react-bootstrap'
import { useCarga } from '../hooks/useCarga.js'
import Campo, { errorDe } from './Campo.jsx'
import InputIngrediente from './InputIngrediente.jsx'

const INGREDIENTE_VACIO = { nombre: '', cantidad: '', unidadId: '', nota: '' }
const PASO_VACIO = { titulo: '', descripcion: '', duracionMin: '' }

export const RECETA_VACIA = {
  titulo: '',
  descripcion: '',
  categoriaId: '',
  dificultadId: '',
  tiempoPrepMin: '',
  porcionesBase: 4,
  ingredientes: [INGREDIENTE_VACIO],
  pasos: [PASO_VACIO],
  consejo: '',
  etiquetas: '',
}

export function recetaAFormulario(receta) {
  return {
    titulo: receta.titulo,
    descripcion: receta.descripcion ?? '',
    categoriaId: receta.categoriaId,
    dificultadId: receta.dificultadId,
    tiempoPrepMin: receta.tiempoPrepMin,
    porcionesBase: receta.porcionesBase,
    ingredientes: receta.ingredientes.map((i) => ({
      nombre: i.ingrediente,
      cantidad: i.cantidad,
      unidadId: i.unidadId,
      nota: i.nota ?? '',
    })),
    pasos: receta.pasos.map((p) => ({
      titulo: p.titulo ?? '',
      descripcion: p.descripcion,
      duracionMin: p.duracionMin,
    })),
    consejo: receta.consejo ?? '',
    etiquetas: (receta.etiquetas ?? []).join(', '),
  }
}

export function formularioAReceta(formulario) {
  return {
    titulo: formulario.titulo.trim(),
    descripcion: formulario.descripcion.trim() || null,
    categoriaId: Number(formulario.categoriaId),
    dificultadId: Number(formulario.dificultadId),
    tiempoPrepMin: Number(formulario.tiempoPrepMin),
    porcionesBase: Number(formulario.porcionesBase),
    ingredientes: formulario.ingredientes.map((i) => ({
      nombre: i.nombre.trim(),
      cantidad: Number(i.cantidad),
      unidadId: Number(i.unidadId),
      nota: i.nota.trim() || null,
    })),
    pasos: formulario.pasos.map((p) => ({
      titulo: p.titulo.trim() || null,
      descripcion: p.descripcion.trim(),
      duracionMin: Number(p.duracionMin),
    })),
    consejo: formulario.consejo.trim() || null,
    etiquetas: formulario.etiquetas
      .split(',')
      .map((etiqueta) => etiqueta.trim())
      .filter((etiqueta) => etiqueta !== ''),
  }
}

// onGuardar(formulario, imagen) debe lanzar el error del API si algo falla.
export default function FormularioReceta({ valoresIniciales, conImagen, textoBoton, onGuardar }) {
  const [formulario, setFormulario] = useState(valoresIniciales)
  const [imagen, setImagen] = useState(null)
  const [error, setError] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const { datos: categorias } = useCarga('/categorias')
  const { datos: dificultades } = useCarga('/dificultades')
  const { datos: unidades } = useCarga('/unidades')

  function cambiar(evento) {
    setFormulario({ ...formulario, [evento.target.name]: evento.target.value })
  }

  function cambiarIngrediente(indice, campo, valor) {
    const ingredientes = [...formulario.ingredientes]
    ingredientes[indice] = { ...ingredientes[indice], [campo]: valor }
    setFormulario({ ...formulario, ingredientes })
  }

  function agregarIngrediente() {
    setFormulario({ ...formulario, ingredientes: [...formulario.ingredientes, INGREDIENTE_VACIO] })
  }

  function quitarIngrediente(indice) {
    const ingredientes = formulario.ingredientes.filter((_, i) => i !== indice)
    setFormulario({ ...formulario, ingredientes })
  }

  function cambiarPaso(indice, campo, valor) {
    const pasos = [...formulario.pasos]
    pasos[indice] = { ...pasos[indice], [campo]: valor }
    setFormulario({ ...formulario, pasos })
  }

  function agregarPaso() {
    setFormulario({ ...formulario, pasos: [...formulario.pasos, PASO_VACIO] })
  }

  function quitarPaso(indice) {
    const pasos = formulario.pasos.filter((_, i) => i !== indice)
    setFormulario({ ...formulario, pasos })
  }

  async function enviar(evento) {
    evento.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await onGuardar(formulario, imagen)
    } catch (err) {
      setError(err)
      setEnviando(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <Form onSubmit={enviar} noValidate className="bg-white rounded-4 shadow-sm p-4">
      {error && <Alert variant="danger">{error.message}</Alert>}

      <Row className="g-4">
        <Col xl={7}>
          <Campo id="titulo" etiqueta="Título" error={errorDe(error, 'titulo')}>
            <Form.Control name="titulo" value={formulario.titulo} onChange={cambiar} />
          </Campo>

          <Campo
            id="descripcion"
            etiqueta="Descripción (opcional)"
            error={errorDe(error, 'descripcion')}
          >
            <Form.Control
              as="textarea"
              rows={3}
              name="descripcion"
              value={formulario.descripcion}
              onChange={cambiar}
            />
          </Campo>

          <Row>
            <Col sm={6} xxl={3}>
              <Campo id="categoriaId" etiqueta="Categoría" error={errorDe(error, 'categoriaId')}>
                <Form.Select name="categoriaId" value={formulario.categoriaId} onChange={cambiar}>
                  <option value="">Elija…</option>
                  {categorias?.map((c) => (
                    <option key={c.categoriaId} value={c.categoriaId}>
                      {c.nombre}
                    </option>
                  ))}
                </Form.Select>
              </Campo>
            </Col>
            <Col sm={6} xxl={3}>
              <Campo id="dificultadId" etiqueta="Dificultad" error={errorDe(error, 'dificultadId')}>
                <Form.Select name="dificultadId" value={formulario.dificultadId} onChange={cambiar}>
                  <option value="">Elija…</option>
                  {dificultades?.map((d) => (
                    <option key={d.dificultadId} value={d.dificultadId}>
                      {d.nombre}
                    </option>
                  ))}
                </Form.Select>
              </Campo>
            </Col>
            <Col sm={6} xxl={3}>
              <Campo
                id="tiempoPrepMin"
                etiqueta="Tiempo (min)"
                error={errorDe(error, 'tiempoPrepMin')}
              >
                <Form.Control
                  type="number"
                  name="tiempoPrepMin"
                  value={formulario.tiempoPrepMin}
                  onChange={cambiar}
                />
              </Campo>
            </Col>
            <Col sm={6} xxl={3}>
              <Campo
                id="porcionesBase"
                etiqueta="Porciones"
                error={errorDe(error, 'porcionesBase')}
              >
                <Form.Control
                  type="number"
                  name="porcionesBase"
                  value={formulario.porcionesBase}
                  onChange={cambiar}
                />
              </Campo>
            </Col>
          </Row>

          <fieldset className="mb-3">
            <legend className="h6">Ingredientes</legend>
            {formulario.ingredientes.map((ingrediente, i) => (
              <div key={i} className="mb-2">
                <Row className="g-2">
                  <Col xs={12} md={4}>
                    <InputIngrediente
                      placeholder="Ingrediente"
                      aria-label={`Ingrediente ${i + 1}`}
                      valor={ingrediente.nombre}
                      onCambio={(valor) => cambiarIngrediente(i, 'nombre', valor)}
                    />
                  </Col>
                  <Col xs={4} md={2}>
                    <Form.Control
                      type="number"
                      placeholder="Cant."
                      aria-label={`Cantidad ${i + 1}`}
                      value={ingrediente.cantidad}
                      onChange={(e) => cambiarIngrediente(i, 'cantidad', e.target.value)}
                    />
                  </Col>
                  <Col xs={8} md={2}>
                    <Form.Select
                      aria-label={`Unidad ${i + 1}`}
                      value={ingrediente.unidadId}
                      onChange={(e) => cambiarIngrediente(i, 'unidadId', e.target.value)}
                    >
                      <option value="">Unidad</option>
                      {unidades?.map((u) => (
                        <option key={u.unidadId} value={u.unidadId}>
                          {u.abreviatura}
                        </option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col xs={9} md={3}>
                    <Form.Control
                      placeholder="Nota (opcional)"
                      aria-label={`Nota ${i + 1}`}
                      value={ingrediente.nota}
                      onChange={(e) => cambiarIngrediente(i, 'nota', e.target.value)}
                    />
                  </Col>
                  <Col xs={3} md={1}>
                    <Button
                      variant="outline-danger"
                      aria-label={`Quitar ingrediente ${i + 1}`}
                      disabled={formulario.ingredientes.length === 1}
                      onClick={() => quitarIngrediente(i)}
                    >
                      ✕
                    </Button>
                  </Col>
                </Row>
                <div className="text-danger small">{errorDe(error, `ingredientes[${i}]`)}</div>
              </div>
            ))}
            <Button variant="outline-primary" size="sm" onClick={agregarIngrediente}>
              + Agregar ingrediente
            </Button>
          </fieldset>
        </Col>

        <Col xl={5}>
          <fieldset className="mb-3">
            <legend className="h6">Pasos</legend>
            {formulario.pasos.map((paso, i) => (
              <div key={i} className="mb-3">
                <div className="d-flex gap-2">
                  <span className="pt-2 fw-bold">{i + 1}.</span>
                  <div className="flex-grow-1 d-grid gap-2">
                    <div className="d-flex gap-2">
                      <Form.Control
                        placeholder="Título del paso (opcional)"
                        aria-label={`Título del paso ${i + 1}`}
                        value={paso.titulo}
                        onChange={(e) => cambiarPaso(i, 'titulo', e.target.value)}
                      />
                      <div className="paso-duracion input-group flex-nowrap">
                        <Form.Control
                          type="number"
                          placeholder="Tiempo"
                          aria-label={`Minutos del paso ${i + 1}`}
                          value={paso.duracionMin}
                          onChange={(e) => cambiarPaso(i, 'duracionMin', e.target.value)}
                        />
                        <span className="input-group-text">min</span>
                      </div>
                    </div>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      placeholder="Describa el paso"
                      aria-label={`Paso ${i + 1}`}
                      value={paso.descripcion}
                      onChange={(e) => cambiarPaso(i, 'descripcion', e.target.value)}
                    />
                  </div>
                  <Button
                    variant="outline-danger"
                    className="align-self-start"
                    aria-label={`Quitar paso ${i + 1}`}
                    disabled={formulario.pasos.length === 1}
                    onClick={() => quitarPaso(i)}
                  >
                    ✕
                  </Button>
                </div>
                <div className="text-danger small">{errorDe(error, `pasos[${i}]`)}</div>
              </div>
            ))}
            <Button variant="outline-primary" size="sm" onClick={agregarPaso}>
              + Agregar paso
            </Button>
          </fieldset>

          <Campo
            id="consejo"
            etiqueta="Consejo del autor (opcional)"
            error={errorDe(error, 'consejo')}
          >
            <Form.Control
              as="textarea"
              rows={2}
              name="consejo"
              value={formulario.consejo}
              onChange={cambiar}
            />
          </Campo>

          <Campo
            id="etiquetas"
            etiqueta="Etiquetas (opcional)"
            error={errorDe(error, 'etiquetas')}
            ayuda="Separadas por coma, hasta 5. Ej.: Tradicional, Sin gluten"
          >
            <Form.Control name="etiquetas" value={formulario.etiquetas} onChange={cambiar} />
          </Campo>

          {conImagen && (
            <Campo id="imagen" etiqueta="Imagen de portada (opcional)" ayuda="JPG, PNG o WebP.">
              <Form.Control
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setImagen(e.target.files[0])}
              />
            </Campo>
          )}

          <Button type="submit" disabled={enviando}>
            {enviando ? 'Guardando…' : textoBoton}
          </Button>
        </Col>
      </Row>
    </Form>
  )
}
