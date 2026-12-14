import { Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import TarjetaReceta from '../TarjetaReceta.jsx'

export default function RecetasRelacionadas({ categoria, recetas }) {
  if (recetas.length === 0) return null

  return (
    <section className="mt-5">
      <div className="d-flex justify-content-between align-items-end mb-3">
        <div>
          <h2 className="h3 mb-0">Recetas relacionadas</h2>
          <p className="small text-muted mb-0">
            Otras ideas de {categoria?.toLowerCase()} que le pueden gustar.
          </p>
        </div>
        <Link to="/" className="fw-semibold text-decoration-none">
          Ver más recetas <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
      <Row className="g-3">
        {recetas.map((receta) => (
          <Col sm={6} lg={3} key={receta.recetaId}>
            <TarjetaReceta receta={receta} />
          </Col>
        ))}
      </Row>
    </section>
  )
}
