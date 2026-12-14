import { useState } from 'react'
import { Alert, Badge, Card, Col, Form, Row } from 'react-bootstrap'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Cargando, { ErrorCarga } from '../../components/Cargando.jsx'
import { useCarga } from '../../hooks/useCarga.js'
import { formatearNumero } from '../../utils/formato.js'

const COLOR = { alta: 'danger', media: 'warning', info: 'info' }
const ROTULO = { alta: 'Prioridad alta', media: 'Atención', info: 'Para aprovechar' }
const ICONO = {
  alta: 'bi-exclamation-octagon',
  media: 'bi-exclamation-triangle',
  info: 'bi-lightbulb',
}
const ORDEN = { alta: 0, media: 1, info: 2 }

export default function AdminTablero() {
  const [mesInicio, setMesInicio] = useState('')
  const [mesFin, setMesFin] = useState('')
  const { datos, error, cargando } = useCarga('/reportes/tablero', {
    mesInicio: mesInicio || undefined,
    mesFin: mesFin || undefined,
  })

  const hallazgos = datos
    ? [...datos.hallazgos].sort((a, b) => ORDEN[a.severidad] - ORDEN[b.severidad])
    : []

  return (
    <>
      <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Tablero de decisiones</h1>
          <p className="text-muted mb-0">
            Indicadores para moderar y mejorar el contenido
            {datos && ` · ${datos.rango.inicio} a ${datos.rango.fin}`}
          </p>
        </div>
        <Row className="g-2 flex-nowrap">
          <Col xs="auto">
            <Form.Label htmlFor="t-desde" className="small text-muted mb-1">
              Desde (mes)
            </Form.Label>
            <Form.Control
              id="t-desde"
              type="month"
              value={mesInicio}
              onChange={(e) => setMesInicio(e.target.value)}
            />
          </Col>
          <Col xs="auto">
            <Form.Label htmlFor="t-hasta" className="small text-muted mb-1">
              Hasta (mes)
            </Form.Label>
            <Form.Control
              id="t-hasta"
              type="month"
              value={mesFin}
              onChange={(e) => setMesFin(e.target.value)}
            />
          </Col>
        </Row>
      </div>

      {cargando && <Cargando />}
      {error && <ErrorCarga error={error} />}
      {datos && (
        <>
          <Row xs={2} lg={4} className="g-3 mb-4">
            <Col>
              <Card className="kpi h-100">
                <Card.Body>
                  <div className="small text-muted mb-2">
                    <i className="bi bi-clipboard-data me-1" aria-hidden="true" />
                    Hallazgos
                  </div>
                  <div className="valor">{hallazgos.length}</div>
                </Card.Body>
              </Card>
            </Col>
            {Object.keys(ROTULO).map((k) => (
              <Col key={k}>
                <Card className={`kpi kpi-${k} h-100`}>
                  <Card.Body>
                    <div className="small text-muted mb-2">
                      <i className={`bi ${ICONO[k]} me-1`} aria-hidden="true" />
                      {ROTULO[k]}
                    </div>
                    <div className="valor">{hallazgos.filter((h) => h.severidad === k).length}</div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {hallazgos.length === 0 && (
            <Alert variant="success">
              Sin hallazgos en este periodo: ningún indicador supera sus umbrales.
            </Alert>
          )}
          <Row xs={1} xl={2} xxl={3} className="g-3">
            {hallazgos.map((h) => (
              <Col key={h.codigo}>
                <TarjetaHallazgo h={h} />
              </Col>
            ))}
          </Row>
        </>
      )}
    </>
  )
}

function TarjetaHallazgo({ h }) {
  const serie = h.items
    .filter((i) => i.valor != null)
    .map((i) => ({ etiqueta: i.etiqueta, valor: Number(i.valor), nota: i.nota }))
  const graficar = serie.length >= 2

  return (
    <Card className="h-100">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <Card.Title as="h2" className="h5 mb-0">
            {h.titulo}
          </Card.Title>
          <Badge
            bg={COLOR[h.severidad]}
            text={h.severidad === 'media' ? 'dark' : undefined}
            pill
            className="text-nowrap"
          >
            <i className={`bi ${ICONO[h.severidad]} me-1`} aria-hidden="true" />
            {ROTULO[h.severidad] ?? h.severidad}
          </Badge>
        </div>
        <p className="small text-muted">{h.detalle}</p>

        {graficar && (
          <div className="tablero-grafico mb-2">
            <ResponsiveContainer width="100%" height={Math.max(140, serie.length * 36 + 24)}>
              <BarChart
                data={serie}
                layout="vertical"
                margin={{ top: 0, right: 48, bottom: 0, left: 0 }}
                barCategoryGap={6}
              >
                <CartesianGrid horizontal={false} stroke="#e7e3d8" />
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="etiqueta"
                  width={130}
                  tick={{ fontSize: 12, fill: '#4b5a50' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(25,135,84,.06)' }}
                  formatter={(v, _n, p) => [formatearNumero(v), p.payload.nota ?? 'Valor']}
                />
                <Bar dataKey="valor" fill="#198754" radius={[0, 4, 4, 0]} maxBarSize={22}>
                  <LabelList
                    dataKey="valor"
                    position="right"
                    formatter={formatearNumero}
                    fontSize={12}
                    fill="#243129"
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {h.items.length > 0 &&
          (graficar ? (
            <details className="small mb-2">
              <summary className="text-muted">Ver datos en tabla</summary>
              <ListaItems items={h.items} />
            </details>
          ) : (
            <ListaItems items={h.items} />
          ))}

        <p className="small mb-0 mt-auto pt-2 border-top">
          <strong>Qué hacer:</strong> {h.accion}
        </p>
      </Card.Body>
    </Card>
  )
}

function ListaItems({ items }) {
  return (
    <ul className="small mt-2">
      {items.map((i, k) => (
        <li key={k}>
          <strong>{i.etiqueta}</strong>
          {i.valor != null && `: ${formatearNumero(i.valor)}`}
          {i.nota && <span className="text-muted"> — {i.nota}</span>}
        </li>
      ))}
    </ul>
  )
}
