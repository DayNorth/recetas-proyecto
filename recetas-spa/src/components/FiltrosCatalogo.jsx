import { useEffect, useState } from 'react'
import { Button, Form } from 'react-bootstrap'
import { useCarga } from '../hooks/useCarga.js'
import InputIngrediente from './InputIngrediente.jsx'

export const FILTROS_VACIOS = {
  categoriaId: '',
  dificultadId: '',
  tiempoMax: '',
  conVideo: false,
  ingredientes: [],
}

const TIEMPOS = [
  { valor: 20, texto: 'Menos de 20 min' },
  { valor: 35, texto: 'Hasta 35 min' },
  { valor: 60, texto: 'Hasta 60 min' },
  { valor: 120, texto: 'Hasta 2 horas' },
]

// Panel lateral de filtros. Los cambios se guardan en un borrador
// y solo se aplican al presionar "Aplicar filtros".
export default function FiltrosCatalogo({ filtros, onAplicar, onLimpiar }) {
  const { datos: dificultades } = useCarga('/dificultades')
  const [borrador, setBorrador] = useState(filtros)
  const [ingrediente, setIngrediente] = useState('')

  // Si los filtros cambian desde afuera (por ejemplo al elegir una categoría), se copia al borrador.
  useEffect(() => {
    setBorrador(filtros)
  }, [filtros])

  function cambiar(campo, valor) {
    setBorrador({ ...borrador, [campo]: valor })
  }

  function agregarIngrediente(nuevo) {
    const yaEsta = borrador.ingredientes.some((i) => i.ingredienteId === nuevo.ingredienteId)
    if (!yaEsta) {
      cambiar('ingredientes', [...borrador.ingredientes, nuevo])
    }
    setIngrediente('')
  }

  function quitarIngrediente(id) {
    cambiar(
      'ingredientes',
      borrador.ingredientes.filter((i) => i.ingredienteId !== id),
    )
  }

  return (
    <aside className="filtros-panel card p-4" aria-label="Filtros">
      <div className="d-flex justify-content-between align-items-center pb-3">
        <h2 className="filtros-titulo mb-0">
          <i className="bi bi-sliders me-2" aria-hidden="true" />
          Filtros
        </h2>
        <button type="button" className="filtros-limpiar" onClick={onLimpiar}>
          Limpiar
        </button>
      </div>

      <div className="filtros-cuerpo pt-4">
        <Form.Group controlId="filtro-dificultad">
          <Form.Label className="filtro-etiqueta">Dificultad</Form.Label>
          <div className="filtro-control">
            <Form.Select
              className="filtro-select"
              value={borrador.dificultadId}
              onChange={(e) => cambiar('dificultadId', Number(e.target.value) || '')}
            >
              <option value="">Todas las dificultades</option>
              {dificultades?.map((d) => (
                <option key={d.dificultadId} value={d.dificultadId}>
                  {d.nombre}
                </option>
              ))}
            </Form.Select>
            <i className="bi bi-chevron-down" aria-hidden="true" />
          </div>
        </Form.Group>

        <Form.Group controlId="filtro-tiempo">
          <Form.Label className="filtro-etiqueta">Tiempo máximo</Form.Label>
          <div className="filtro-control">
            <Form.Select
              className="filtro-select"
              value={borrador.tiempoMax}
              onChange={(e) => cambiar('tiempoMax', Number(e.target.value) || '')}
            >
              <option value="">Cualquier duración</option>
              {TIEMPOS.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.texto}
                </option>
              ))}
            </Form.Select>
            <i className="bi bi-clock" aria-hidden="true" />
          </div>
        </Form.Group>

        <div>
          <label className="filtro-etiqueta form-label" htmlFor="filtro-ingrediente">
            Ingredientes
          </label>
          <div className="filtro-ingrediente">
            <InputIngrediente
              id="filtro-ingrediente"
              placeholder="Escriba y elija un ingrediente…"
              valor={ingrediente}
              onCambio={setIngrediente}
              onSeleccion={agregarIngrediente}
            />
          </div>
          <div className="d-flex flex-wrap gap-2 pt-2">
            {borrador.ingredientes.map((i) => (
              <span key={i.ingredienteId} className="filtro-chip">
                {i.nombre}
                <button
                  type="button"
                  aria-label={`Quitar ${i.nombre}`}
                  onClick={() => quitarIngrediente(i.ingredienteId)}
                >
                  <i className="bi bi-x" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="filtro-casillas">
          <Form.Check
            id="filtro-video"
            label="Con video tutorial"
            checked={borrador.conVideo}
            onChange={(e) => cambiar('conVideo', e.target.checked)}
          />
        </div>

        <Button
          variant="success"
          className="filtros-aplicar w-100"
          onClick={() => onAplicar(borrador)}
        >
          Aplicar filtros <i className="bi bi-check-lg" aria-hidden="true" />
        </Button>
      </div>
    </aside>
  )
}
