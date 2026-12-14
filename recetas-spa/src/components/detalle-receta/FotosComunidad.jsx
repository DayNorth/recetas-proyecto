import api from '../../api/api.js'
import { useAuth } from '../../auth/AuthContext.jsx'
import { urlArchivo } from '../../utils/archivos.js'
import { useAvisos } from '../Avisos.jsx'
import SubirFotoComunidad from './SubirFotoComunidad.jsx'

export default function FotosComunidad({ recetaId, fotos, esAutor, onSubida, onQuitada }) {
  const { usuario, esAdmin } = useAuth()
  const avisar = useAvisos()

  async function quitar(foto) {
    if (!window.confirm('¿Quitar esta foto?')) return
    try {
      await api.delete(`/recetas/${recetaId}/fotos-comunidad/${foto.multimediaId}`)
      onQuitada(foto.multimediaId)
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  return (
    <section className="mt-5 no-imprimir">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
        <div>
          <h2 className="h3 mb-0">Fotos de la comunidad</h2>
          <p className="small text-muted mb-0">
            Resultados de quienes ya prepararon esta receta en casa.
          </p>
        </div>
        {!esAutor && <SubirFotoComunidad recetaId={recetaId} onSubida={onSubida} />}
      </div>

      {fotos.length === 0 && <p className="text-muted small">Aún no hay fotos.</p>}

      <div className="galeria">
        {fotos.map((foto) => {
          const puedeQuitar = usuario?.usuarioId === foto.subidaPorId || esAutor || esAdmin
          return (
            <figure key={foto.multimediaId} className="foto-comunidad m-0">
              <img src={urlArchivo(foto.ruta)} alt={`Foto de ${foto.subidaPor}`} loading="lazy" />
              <figcaption>Foto por {foto.subidaPor}</figcaption>
              {puedeQuitar && (
                <button
                  type="button"
                  className="boton-redondo"
                  onClick={() => quitar(foto)}
                  aria-label="Quitar foto"
                >
                  <i className="bi bi-trash" aria-hidden="true" />
                </button>
              )}
            </figure>
          )
        })}
      </div>
    </section>
  )
}
