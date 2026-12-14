import { useEffect, useRef, useState } from 'react'
import { Button, Modal, ProgressBar } from 'react-bootstrap'

const formatearMinutos = (segundos) => {
  const mm = String(Math.floor(segundos / 60)).padStart(2, '0')
  const ss = String(segundos % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

/** Pantalla completa con un paso a la vez, temporizador y la pantalla siempre encendida. */
export default function ModoCocina({ pasos, titulo, abierto, onCerrar }) {
  const [indice, setIndice] = useState(0)
  const [restante, setRestante] = useState(0)
  const [corriendo, setCorriendo] = useState(false)
  const bloqueoPantalla = useRef(null)
  const paso = pasos[indice]

  useEffect(() => {
    setRestante((paso?.duracionMin ?? 0) * 60)
    setCorriendo(false)
  }, [indice, paso])

  useEffect(() => {
    if (!corriendo) return
    const temporizador = setInterval(() => {
      setRestante((r) => {
        if (r <= 1) {
          setCorriendo(false)
          navigator.vibrate?.(400)
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(temporizador)
  }, [corriendo])

  useEffect(() => {
    if (!abierto) return
    setIndice(0)
    navigator.wakeLock
      ?.request('screen')
      .then((bloqueo) => {
        bloqueoPantalla.current = bloqueo
      })
      .catch(() => {})
    return () => {
      bloqueoPantalla.current?.release().catch(() => {})
      bloqueoPantalla.current = null
    }
  }, [abierto])

  if (!paso) return null

  const esUltimo = indice === pasos.length - 1
  const reiniciar = () => {
    setRestante(paso.duracionMin * 60)
    setCorriendo(false)
  }

  return (
    <Modal show={abierto} onHide={onCerrar} fullscreen>
      <Modal.Header closeButton>
        <Modal.Title as="h2" className="h5 mb-0">
          Modo cocina · {titulo}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="d-flex flex-column">
        <ProgressBar
          now={((indice + 1) / pasos.length) * 100}
          variant="success"
          className="modo-cocina-progreso mb-4"
          aria-label={`Paso ${indice + 1} de ${pasos.length}`}
        />
        <div className="modo-cocina-paso mx-auto w-100 flex-grow-1 d-flex flex-column justify-content-center">
          <p className="text-success fw-semibold mb-1">
            Paso {indice + 1} de {pasos.length}
          </p>
          {paso.titulo && <h3 className="display-6 mb-3">{paso.titulo}</h3>}
          <p className="fs-3 lh-base mb-4">{paso.descripcion}</p>

          <div className="d-flex flex-wrap align-items-center gap-3">
            <span className="titulo-serif display-5" aria-live="polite">
              {formatearMinutos(restante)}
            </span>
            <Button
              variant={corriendo ? 'outline-success' : 'success'}
              onClick={() => setCorriendo(!corriendo)}
              disabled={restante === 0}
            >
              <i
                className={`bi ${corriendo ? 'bi-pause-fill' : 'bi-play-fill'} me-1`}
                aria-hidden="true"
              />
              {corriendo ? 'Pausar' : 'Iniciar'} temporizador
            </Button>
            <Button variant="light" className="border" onClick={reiniciar}>
              <i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true" />
              Reiniciar
            </Button>
            {restante === 0 && (
              <span className="text-success fw-semibold">
                <i className="bi bi-bell-fill me-1" aria-hidden="true" />
                ¡Tiempo!
              </span>
            )}
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer className="justify-content-between">
        <Button
          variant="light"
          className="border"
          disabled={indice === 0}
          onClick={() => setIndice(indice - 1)}
        >
          <i className="bi bi-arrow-left me-1" aria-hidden="true" />
          Anterior
        </Button>
        {esUltimo ? (
          <Button variant="success" onClick={onCerrar}>
            <i className="bi bi-check2 me-1" aria-hidden="true" />
            Terminar
          </Button>
        ) : (
          <Button variant="success" onClick={() => setIndice(indice + 1)}>
            Siguiente
            <i className="bi bi-arrow-right ms-1" aria-hidden="true" />
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  )
}
