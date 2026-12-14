import { useEffect, useRef } from 'react'
import api from '../api/api.js'

// Registra en el servidor qué hace el visitante con la receta (leer, imprimir, cambiar porciones...).
// Cada tipo de señal se envía una sola vez. Devuelve la función enviarSenal(tipo).
export function useSenalesDeInteres(recetaId) {
  const enviadas = useRef([])

  function enviarSenal(tipo) {
    if (enviadas.current.includes(tipo)) return
    enviadas.current.push(tipo)
    api.post(`/recetas/${recetaId}/interacciones`, { tipo }).catch(() => {})
  }

  useEffect(() => {
    // LECTURA: después de 30 segundos con la pestaña visible.
    let segundos = 0
    const contador = setInterval(() => {
      if (document.hidden) return
      segundos++
      if (segundos === 30) enviarSenal('LECTURA')
    }, 1000)

    const alImprimir = () => enviarSenal('IMPRIMIR')
    window.addEventListener('afterprint', alImprimir)

    return () => {
      clearInterval(contador)
      window.removeEventListener('afterprint', alImprimir)
    }
  }, [recetaId]) // eslint-disable-line react-hooks/exhaustive-deps

  return enviarSenal
}
