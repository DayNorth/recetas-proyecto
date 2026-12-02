import { Col, Row } from 'react-bootstrap'

// Pantalla dividida para login y registro: imagen a la izquierda (solo ≥ lg), formulario a la derecha.
export default function PantallaAuth({ titulo, lema, children }) {
  return (
    <Row className="g-0 shadow rounded-4 overflow-hidden bg-white mx-auto" style={{ maxWidth: 1100 }}>
      <Col lg={6} className="auth-imagen d-none d-lg-flex flex-column justify-content-end text-white p-5">
        <h2 className="display-6 fw-bold">{lema}</h2>
        <p className="mb-0 text-white-50">Descubra, comparta y guarde recetas.</p>
      </Col>
      <Col lg={6} className="p-4 p-md-5 d-flex flex-column justify-content-center">
        <h1 className="h3 mb-4">{titulo}</h1>
        {children}
      </Col>
    </Row>
  )
}
