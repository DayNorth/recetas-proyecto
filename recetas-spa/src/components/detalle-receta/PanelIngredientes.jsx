import { Button } from 'react-bootstrap'
import { formatearNumero } from '../../utils/formato.js'

export default function PanelIngredientes({
  receta,
  ingredientes,
  porciones,
  onCambiarPorciones,
  onModoCocina,
}) {
  const primerNombreAutor = receta.autor.nombre.split(' ')[0]

  return (
    <div className="ingredientes-fijos">
      <div className="panel p-4">
        <div className="d-flex justify-content-between align-items-center gap-3 mb-1">
          <h2 className="h3 mb-0">
            <i className="bi bi-basket text-success me-2" aria-hidden="true" />
            Ingredientes
          </h2>
          <div className="stepper no-imprimir" role="group" aria-label="Porciones">
            <button
              type="button"
              onClick={() => onCambiarPorciones(-1)}
              disabled={Number(porciones) <= 1}
              aria-label="Menos porciones"
            >
              −
            </button>
            <span
              className="stepper-valor small fw-semibold text-success text-center"
              aria-live="polite"
            >
              {porciones} porciones
            </span>
            <button type="button" onClick={() => onCambiarPorciones(1)} aria-label="Más porciones">
              +
            </button>
          </div>
        </div>

        <p className="small text-muted mb-3 no-imprimir">
          Marque los ingredientes a medida que los aliste.
        </p>

        <div>
          {ingredientes.map((ingrediente) => (
            <label key={ingrediente.ingredienteId} className="ingrediente">
              <input type="checkbox" className="form-check-input no-imprimir" />
              <span>
                <span className="cantidad">
                  {formatearNumero(ingrediente.cantidad)} {ingrediente.unidad}
                </span>{' '}
                {ingrediente.ingrediente}
                {ingrediente.nota && <span className="text-muted"> ({ingrediente.nota})</span>}
              </span>
            </label>
          ))}
        </div>

        {receta.consejo && (
          <div className="consejo p-3 mt-3">
            <div className="small fw-bold text-success mb-1">
              <i className="bi bi-lightbulb me-1" aria-hidden="true" />
              Consejo de {primerNombreAutor}
            </div>
            <p className="texto-holgado small text-secondary mb-0">{receta.consejo}</p>
          </div>
        )}
      </div>

      <div className="cta-cocina p-3 mt-3 d-flex flex-wrap justify-content-between align-items-center gap-2 no-imprimir">
        <div>
          <div className="titulo-serif fs-5 text-white">¿Va a cocinar ahora?</div>
          <div className="cta-cocina-texto small">
            Un paso a la vez, con temporizador y la pantalla encendida.
          </div>
        </div>
        <Button variant="light" className="text-success fw-semibold" onClick={onModoCocina}>
          <i className="bi bi-play-circle me-1" aria-hidden="true" />
          Iniciar modo cocina
        </Button>
      </div>
    </div>
  )
}
