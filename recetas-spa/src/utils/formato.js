const IDIOMA = 'es-CR'

export const formatearNumero = (valor) =>
  Number(valor).toLocaleString(IDIOMA, { maximumFractionDigits: 2 })

export const formatearFecha = (fecha) => new Date(fecha).toLocaleDateString(IDIOMA)

export const formatearFechaCorta = (fecha) =>
  new Date(fecha).toLocaleDateString(IDIOMA, { day: 'numeric', month: 'short', year: 'numeric' })

export const formatearFechaLarga = (fecha) =>
  new Date(fecha).toLocaleDateString(IDIOMA, { day: 'numeric', month: 'long', year: 'numeric' })

export const formatearFechaHora = (fecha) =>
  new Date(fecha).toLocaleString(IDIOMA, { dateStyle: 'short', timeStyle: 'short' })
