import { Button } from 'react-bootstrap'
import SubirFotoComunidad from './SubirFotoComunidad.jsx'

const textoPreparada = (total) => {
  if (total <= 0) return ''
  return `${total} ${total === 1 ? 'persona la preparó' : 'personas la prepararon'}. `
}

export default function ListaPasos({ receta, esAutor, preparada, onPreparada, onFotoSubida }) {
  const minutosTotales = receta.pasos.reduce((total, paso) => total + (paso.duracionMin ?? 0), 0)

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h2 className="h2 mb-0">Preparación paso a paso</h2>
        <span className="pastilla small text-muted">
          {receta.pasos.length} pasos · {minutosTotales} min
        </span>
      </div>

      <div className="d-grid gap-3">
        {receta.pasos.map((paso) => (
          <div className="paso" key={paso.numero}>
            <span className="paso-numero">{paso.numero}</span>
            <div className="flex-grow-1">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                <h3 className="h5 mb-0">{paso.titulo ?? `Paso ${paso.numero}`}</h3>
                <span className="paso-tiempo">
                  <i className="bi bi-stopwatch me-1" aria-hidden="true" />
                  {paso.duracionMin} min
                </span>
              </div>
              <p className="paso-descripcion mb-0 text-secondary">{paso.descripcion}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="panel p-3 mt-3 d-flex flex-wrap justify-content-between align-items-center gap-3 no-imprimir">
        <div className="d-flex align-items-center gap-3">
          <i className="bi bi-check-circle-fill text-success fs-3" aria-hidden="true" />
          <div>
            <div className="fw-semibold">¿Completó todos los pasos?</div>
            <div className="small text-muted">
              {textoPreparada(preparada.total)}
              Comparta su versión con una foto.
            </div>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {!esAutor && <SubirFotoComunidad recetaId={receta.recetaId} onSubida={onFotoSubida} />}
          <Button
            variant={preparada.activo ? 'outline-success' : 'success'}
            onClick={onPreparada}
            aria-pressed={preparada.activo}
          >
            <i
              className={`bi ${preparada.activo ? 'bi-check2-circle' : 'bi-egg-fried'} me-1`}
              aria-hidden="true"
            />
            {preparada.activo ? 'La preparé' : 'He cocinado esto'}
          </Button>
        </div>
      </div>
    </>
  )
}
