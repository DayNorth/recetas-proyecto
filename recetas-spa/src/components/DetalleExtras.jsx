import { useEffect, useRef, useState } from 'react'
import { Button, Form, Modal, ProgressBar } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { api } from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useAvisos } from './Avisos.jsx'

// Piezas del detalle de receta que vienen del rediseño (Stitch): modo cocina, reportar,
// lista de compras, sello de verificada y fotos de la comunidad.

export const MOTIVOS = [
  ['SPAM', 'Spam o publicidad'],
  ['OFENSIVO', 'Contenido ofensivo'],
  ['INCORRECTO', 'Información incorrecta o peligrosa'],
  ['DERECHOS_AUTOR', 'Copia sin permiso'],
  ['OTRO', 'Otro motivo'],
]

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

/** Modo cocina: un paso a la vez, temporizador con el tiempo estimado y pantalla siempre encendida. */
export function ModoCocina({ pasos, titulo, abierto, onCerrar }) {
  const [i, setI] = useState(0)
  const [restante, setRestante] = useState(0)
  const [corriendo, setCorriendo] = useState(false)
  const bloqueo = useRef(null)
  const paso = pasos[i]

  // Reinicia el temporizador al cambiar de paso.
  useEffect(() => { setRestante((paso?.duracionMin ?? 0) * 60); setCorriendo(false) }, [i, paso])

  useEffect(() => {
    if (!corriendo) return
    const t = setInterval(() => setRestante((r) => {
      if (r <= 1) { setCorriendo(false); navigator.vibrate?.(400); return 0 }
      return r - 1
    }), 1000)
    return () => clearInterval(t)
  }, [corriendo])

  // Wake Lock: evita que la pantalla se apague mientras se cocina (si el navegador lo permite).
  useEffect(() => {
    if (!abierto) return
    setI(0)
    navigator.wakeLock?.request('screen').then((b) => { bloqueo.current = b }).catch(() => {})
    return () => { bloqueo.current?.release().catch(() => {}); bloqueo.current = null }
  }, [abierto])

  if (!paso) return null
  const total = paso.duracionMin * 60
  return (
    <Modal show={abierto} onHide={onCerrar} fullscreen>
      <Modal.Header closeButton>
        <Modal.Title as="h2" className="h5 mb-0">Modo cocina · {titulo}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="d-flex flex-column">
        <ProgressBar now={((i + 1) / pasos.length) * 100} variant="success" className="mb-4" style={{ height: 6 }}
          aria-label={`Paso ${i + 1} de ${pasos.length}`} />
        <div className="mx-auto w-100 flex-grow-1 d-flex flex-column justify-content-center" style={{ maxWidth: 820 }}>
          <p className="text-success fw-semibold mb-1">Paso {i + 1} de {pasos.length}</p>
          {paso.titulo && <h3 className="display-6 mb-3">{paso.titulo}</h3>}
          <p className="fs-3 lh-base mb-4">{paso.descripcion}</p>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <span className="titulo-serif display-5" aria-live="polite">{mmss(restante)}</span>
            <Button variant={corriendo ? 'outline-success' : 'success'} onClick={() => setCorriendo(!corriendo)} disabled={restante === 0}>
              <i className={`bi ${corriendo ? 'bi-pause-fill' : 'bi-play-fill'} me-1`} aria-hidden="true" />{corriendo ? 'Pausar' : 'Iniciar'} temporizador
            </Button>
            <Button variant="light" className="border" onClick={() => { setRestante(total); setCorriendo(false) }}>
              <i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true" />Reiniciar
            </Button>
            {restante === 0 && <span className="text-success fw-semibold"><i className="bi bi-bell-fill me-1" aria-hidden="true" />¡Tiempo!</span>}
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer className="justify-content-between">
        <Button variant="light" className="border" disabled={i === 0} onClick={() => setI(i - 1)}>
          <i className="bi bi-arrow-left me-1" aria-hidden="true" />Anterior
        </Button>
        {i < pasos.length - 1
          ? <Button variant="success" onClick={() => setI(i + 1)}>Siguiente<i className="bi bi-arrow-right ms-1" aria-hidden="true" /></Button>
          : <Button variant="success" onClick={onCerrar}><i className="bi bi-check2 me-1" aria-hidden="true" />Terminar</Button>}
      </Modal.Footer>
    </Modal>
  )
}

/** Pide el motivo de una acción de moderación. Si `onEnviar` falla, el modal queda abierto con lo escrito. */
export function ModalMotivo({ abierto, titulo, accion, variante, onCerrar, onEnviar, children }) {
  const avisar = useAvisos()
  const [motivo, setMotivo] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    try {
      await onEnviar(motivo.trim())
      setMotivo('')
    } catch (err) { avisar(err.message, 'danger') } finally { setEnviando(false) }
  }

  return (
    <Modal show={abierto} onHide={onCerrar} centered>
      <Form onSubmit={enviar}>
        <Modal.Header closeButton><Modal.Title as="h2" className="h5">{titulo}</Modal.Title></Modal.Header>
        <Modal.Body>
          <p>{children}</p>
          <Form.Group controlId="motivo-moderacion">
            <Form.Label>Motivo</Form.Label>
            <Form.Control as="textarea" rows={3} maxLength={500} autoFocus required value={motivo} onChange={(e) => setMotivo(e.target.value)} />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onCerrar}>Cancelar</Button>
          <Button type="submit" variant={variante} disabled={enviando || !motivo.trim()}>{accion}</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  )
}

/** "Reportar" una receta, un comentario o una respuesta: crea una denuncia que revisa un administrador. */
export function ReportarContenido({ recetaId, comentarioId, respuestaId }) {
  const texto = recetaId ? 'Reportar receta' : comentarioId ? 'Reportar comentario' : 'Reportar respuesta'
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('INCORRECTO')
  const [descripcion, setDescripcion] = useState('')
  const [enviando, setEnviando] = useState(false)

  const abrir = () => (usuario ? setAbierto(true) : avisar('Inicie sesión para reportar contenido.', 'warning'))
  const enviar = async (e) => {
    e.preventDefault()
    setEnviando(true)
    try {
      await api.post('/api/reportes-contenido', { recetaId, comentarioId, respuestaId, motivo, descripcion: descripcion.trim() || null })
      avisar('Gracias: un administrador revisará su reporte.')
      setAbierto(false)
      setDescripcion('')
    } catch (err) { avisar(err.message, 'danger') } finally { setEnviando(false) }
  }

  return (
    <>
      <button type="button" className="btn btn-link btn-sm p-0 text-muted text-decoration-underline" onClick={abrir}>
        <i className="bi bi-flag me-1" aria-hidden="true" />{texto}
      </button>
      <Modal show={abierto} onHide={() => setAbierto(false)} centered>
        <Form onSubmit={enviar}>
          <Modal.Header closeButton><Modal.Title as="h2" className="h5">{texto}</Modal.Title></Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3" controlId="reporte-motivo">
              <Form.Label>Motivo</Form.Label>
              <Form.Select value={motivo} onChange={(e) => setMotivo(e.target.value)}>
                {MOTIVOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </Form.Select>
            </Form.Group>
            <Form.Group controlId="reporte-detalle">
              <Form.Label>Detalle (opcional)</Form.Label>
              <Form.Control as="textarea" rows={3} maxLength={500} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setAbierto(false)}>Cancelar</Button>
            <Button type="submit" variant="danger" disabled={enviando}>{enviando ? 'Enviando…' : 'Enviar reporte'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  )
}

/** "Agregar a lista": arma una lista de compras con los ingredientes para las porciones elegidas. */
export function AgregarALista({ receta, porciones }) {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const [enviando, setEnviando] = useState(false)

  const agregar = async () => {
    if (!usuario) return avisar('Inicie sesión para crear listas de compras.', 'warning')
    setEnviando(true)
    try {
      const n = Math.min(100, Math.max(1, Number(porciones) || receta.porcionesBase)) // el API admite 1 a 100 porciones
      await api.post('/api/listas', { recetaId: receta.recetaId, porciones: n, nombre: `Compras: ${receta.titulo}`.slice(0, 80) })
      avisar(<>Lista de compras creada. <Link to="/listas" className="text-white fw-semibold">Ver mis listas</Link></>)
    } catch (e) { avisar(e.message, 'danger') } finally { setEnviando(false) }
  }

  return (
    <Button variant="light" className="border text-success" onClick={agregar} disabled={enviando}>
      <i className="bi bi-cart-plus me-1" aria-hidden="true" />Agregar a lista
    </Button>
  )
}

/** Sello "Receta verificada" que pone o quita un administrador. */
export function BotonVerificar({ recetaId, verificada, onCambio }) {
  const avisar = useAvisos()
  const alternar = async () => {
    try {
      const r = await (verificada ? api.del : api.put)(`/api/moderacion/recetas/${recetaId}/verificada`)
      onCambio(r.verificada)
      avisar(r.verificada ? 'Receta marcada como verificada.' : 'Se quitó el sello de verificada.')
    } catch (e) { avisar(e.message, 'danger') }
  }
  return (
    <Button variant="light" className="border" onClick={alternar} aria-pressed={verificada}>
      <i className={`bi ${verificada ? 'bi-patch-check-fill text-success' : 'bi-patch-check'} me-1`} aria-hidden="true" />
      {verificada ? 'Verificada' : 'Verificar'}
    </Button>
  )
}

/** Botón "Subir foto" de la comunidad (lo usa quien no es el autor). */
export function SubirFotoComunidad({ recetaId, onSubida, variante = 'light' }) {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const entrada = useRef(null)
  const [enviando, setEnviando] = useState(false)

  const subir = async (e) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    const cuerpo = new FormData()
    cuerpo.append('archivo', archivo)
    setEnviando(true)
    try {
      onSubida(await api.post(`/api/recetas/${recetaId}/fotos-comunidad`, cuerpo))
      avisar('¡Gracias por compartir su foto!')
    } catch (err) { avisar(err.message, 'danger') } finally { setEnviando(false) }
  }

  return (
    <>
      <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp" className="d-none" onChange={subir} aria-hidden="true" tabIndex={-1} />
      <Button variant={variante} className={variante === 'light' ? 'border text-success' : ''} disabled={enviando}
        onClick={() => (usuario ? entrada.current?.click() : avisar('Inicie sesión para compartir su foto.', 'warning'))}>
        <i className="bi bi-camera me-1" aria-hidden="true" />{enviando ? 'Subiendo…' : 'Subir foto'}
      </Button>
    </>
  )
}
