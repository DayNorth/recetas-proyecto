import { Container } from 'react-bootstrap'
import { useCarga } from '../../hooks/useCarga.js'

const FORMATO_FECHA = new Intl.DateTimeFormat('es-CR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export default function FranjaSuperior() {
  const total = useCarga('/recetas', { tamano: 1 })

  return (
    <div className="franja-superior d-none d-lg-block">
      <Container className="h-100 d-flex align-items-center justify-content-between">
        <span>
          <span className="punto" aria-hidden="true" />
          Cocina · Comparte · Disfruta
          <span className="sep">|</span>
          <em>Cuaderno de cocina de la comunidad</em>
        </span>
        <span>
          {FORMATO_FECHA.format(new Date())}
          {total.datos && (
            <>
              <span className="sep">·</span>
              <strong>{total.datos.total} recetas publicadas</strong>
            </>
          )}
        </span>
      </Container>
    </div>
  )
}
