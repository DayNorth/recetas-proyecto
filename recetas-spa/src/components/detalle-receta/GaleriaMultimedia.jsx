import { urlArchivo } from '../../utils/archivos.js'

export default function GaleriaMultimedia({
  titulo,
  imagenes,
  videos,
  documentos,
  onSeleccionar,
  onAbrirDocumento,
}) {
  return (
    <section className="mt-5" id="galeria">
      <h2 className="h3 mb-3">Fotos y videos</h2>

      {imagenes.length > 0 && (
        <div className="galeria">
          {imagenes.map((imagen) => (
            <button
              key={imagen.multimediaId}
              type="button"
              onClick={() => onSeleccionar(imagen)}
              aria-label="Ver imagen en grande"
            >
              <img
                src={urlArchivo(imagen.ruta)}
                alt={imagen.descripcion ?? titulo}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}

      {videos.length > 0 && (
        <div className="row g-3 mt-1">
          {videos.map((video) => (
            <div key={video.multimediaId} className="col-lg-6">
              <div className="ratio ratio-16x9 rounded-3 overflow-hidden">
                <iframe
                  src={video.ruta}
                  title={video.descripcion ?? 'Video de la receta'}
                  allowFullScreen
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {documentos.length > 0 && (
        <p className="mt-3">
          {documentos.map((documento) => (
            <a
              key={documento.multimediaId}
              href={urlArchivo(documento.ruta)}
              target="_blank"
              rel="noreferrer"
              className="me-3"
              onClick={onAbrirDocumento}
            >
              <i className="bi bi-file-earmark-text me-1" aria-hidden="true" />
              {documento.descripcion ?? 'Documento'}
            </a>
          ))}
        </p>
      )}
    </section>
  )
}
