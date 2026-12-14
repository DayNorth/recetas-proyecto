import { useEffect, useState } from 'react'
import api from '../api/api.js'

export function useIngredientesEscalados(receta, porciones) {
  const [ingredientes, setIngredientes] = useState(receta.ingredientes)

  useEffect(() => {
    if (porciones === receta.porcionesBase) {
      setIngredientes(receta.ingredientes)
      return
    }

    // Se espera 300 ms para no hacer una petición por cada clic en + o −.
    const temporizador = setTimeout(async () => {
      try {
        const respuesta = await api.get(`/recetas/${receta.recetaId}/ingredientes`, {
          params: { porciones },
        })
        setIngredientes(respuesta.data.ingredientes)
      } catch {
        setIngredientes(receta.ingredientes)
      }
    }, 300)

    return () => clearTimeout(temporizador)
  }, [porciones, receta])

  return ingredientes
}
