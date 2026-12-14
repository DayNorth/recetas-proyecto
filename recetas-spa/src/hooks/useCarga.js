import { useEffect, useState } from 'react'
import api from '../api/api.js'

// Hace un GET al API y devuelve { datos, cargando, error, recargar }.
// Vuelve a cargar cada vez que cambian la url o los parámetros.
export function useCarga(url, parametros) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [recargas, setRecargas] = useState(0)

  // Los parámetros se comparan como texto para no recargar en cada render.
  const parametrosTexto = JSON.stringify(parametros)

  useEffect(() => {
    // Si el componente cambia de url antes de que llegue la respuesta, se ignora la respuesta vieja.
    let ignorar = false

    setCargando(true)
    setError(null)
    api
      .get(url, { params: parametros })
      .then((respuesta) => {
        if (!ignorar) setDatos(respuesta.data)
      })
      .catch((err) => {
        if (!ignorar) {
          setDatos(null)
          setError(err)
        }
      })
      .finally(() => {
        if (!ignorar) setCargando(false)
      })

    return () => {
      ignorar = true
    }
  }, [url, parametrosTexto, recargas])

  function recargar() {
    setRecargas(recargas + 1)
  }

  return { datos, cargando, error, recargar }
}
