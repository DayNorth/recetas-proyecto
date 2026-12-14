import { useEffect, useRef, useState } from 'react'
import { Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

const CAMPOS_EDITABLES = 'input, textarea, select, [contenteditable]'

/** Botón "Buscar" que se convierte en campo. El atajo "/" lo abre desde cualquier pantalla. */
export default function BuscadorCabecera() {
  const navegar = useNavigate()
  const [abierto, setAbierto] = useState(false)
  const [termino, setTermino] = useState('')
  const campo = useRef(null)

  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key !== '/' || e.target.closest(CAMPOS_EDITABLES)) return
      e.preventDefault()
      setAbierto(true)
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [])

  useEffect(() => {
    if (abierto) campo.current?.focus()
  }, [abierto])

  const buscar = (e) => {
    e.preventDefault()
    const texto = termino.trim()
    navegar(texto ? `/?q=${encodeURIComponent(texto)}` : '/')
    setTermino('')
    setAbierto(false)
  }

  if (!abierto) {
    return (
      <button
        type="button"
        className="buscar-disparador"
        onClick={() => setAbierto(true)}
        aria-keyshortcuts="/"
      >
        <i className="bi bi-search" aria-hidden="true" />
        Buscar
        <kbd>/</kbd>
      </button>
    )
  }

  return (
    <Form onSubmit={buscar} className="buscar-campo" role="search">
      <i className="bi bi-search" aria-hidden="true" />
      <Form.Control
        ref={campo}
        type="search"
        placeholder="Buscar recetas…"
        aria-label="Buscar recetas"
        value={termino}
        onChange={(e) => setTermino(e.target.value)}
        onBlur={() => !termino && setAbierto(false)}
        onKeyDown={(e) => e.key === 'Escape' && setAbierto(false)}
      />
      <kbd>Enter</kbd>
    </Form>
  )
}
