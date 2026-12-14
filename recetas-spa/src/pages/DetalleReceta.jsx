import { useState } from 'react'
import { Alert, Col, Row } from 'react-bootstrap'
import { useParams, useSearchParams } from 'react-router-dom'
import api from '../api/api.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useAvisos } from '../components/Avisos.jsx'
import Cargando, { ErrorCarga } from '../components/Cargando.jsx'
import BarraRuta from '../components/detalle-receta/BarraRuta.jsx'
import Comentarios from '../components/detalle-receta/Comentarios.jsx'
import FotosComunidad from '../components/detalle-receta/FotosComunidad.jsx'
import FotosDeLaReceta from '../components/detalle-receta/FotosDeLaReceta.jsx'
import GaleriaMultimedia from '../components/detalle-receta/GaleriaMultimedia.jsx'
import ListaPasos from '../components/detalle-receta/ListaPasos.jsx'
import ModoCocina from '../components/detalle-receta/ModoCocina.jsx'
import PanelIngredientes from '../components/detalle-receta/PanelIngredientes.jsx'
import RecetasRelacionadas from '../components/detalle-receta/RecetasRelacionadas.jsx'
import ResumenReceta from '../components/detalle-receta/ResumenReceta.jsx'
import { useCarga } from '../hooks/useCarga.js'
import { useIngredientesEscalados } from '../hooks/useIngredientesEscalados.js'
import { useSenalesDeInteres } from '../hooks/useSenalesDeInteres.js'

export default function DetalleReceta() {
  const { id } = useParams()
  const [parametrosUrl] = useSearchParams()
  const {
    datos: receta,
    cargando,
    error,
  } = useCarga(`/recetas/${id}`, {
    busquedaId: parametrosUrl.get('busquedaId') ?? undefined,
  })

  if (cargando) return <Cargando />
  if (error) return <ErrorCarga error={error} />
  return <ContenidoReceta key={receta.recetaId} receta={receta} />
}

function ContenidoReceta({ receta }) {
  const { usuario } = useAuth()
  const avisar = useAvisos()
  const enviarSenal = useSenalesDeInteres(receta.recetaId)
  const esAutor = usuario?.usuarioId === receta.autor.usuarioId
  const urlReceta = `/recetas/${receta.recetaId}`

  const [porciones, setPorciones] = useState(receta.porcionesBase)
  const ingredientes = useIngredientesEscalados(receta, porciones)
  const [meGusta, setMeGusta] = useState({
    activo: receta.meGusta ?? false,
    total: receta.totalMeGusta,
  })
  const [favorito, setFavorito] = useState(receta.favorito ?? false)
  const [preparada, setPreparada] = useState({
    activo: receta.laPreparo ?? false,
    total: receta.totalPreparadas ?? 0,
  })
  const [verificada, setVerificada] = useState(receta.verificada)
  const [archivos, setArchivos] = useState(receta.multimedia ?? [])
  const [imagenActiva, setImagenActiva] = useState(null)
  const [modoCocinaAbierto, setModoCocinaAbierto] = useState(false)

  const delAutor = archivos.filter((archivo) => !archivo.subidaPorId)
  const deLaComunidad = archivos.filter((archivo) => archivo.subidaPorId)
  const imagenes = delAutor.filter((archivo) => archivo.tipo === 'IMAGEN')
  const videos = delAutor.filter((archivo) => archivo.tipo === 'VIDEO')
  const documentos = delAutor.filter((archivo) => archivo.tipo === 'DOCUMENTO')
  const portada = imagenes.find((imagen) => imagen.esPortada) ?? imagenes[0]

  function pedirSesion() {
    avisar('Inicie sesión para usar esta opción.', 'warning')
  }

  async function alternarMeGusta() {
    if (!usuario) return pedirSesion()
    try {
      const url = `${urlReceta}/me-gusta`
      const respuesta = meGusta.activo ? await api.delete(url) : await api.put(url)
      setMeGusta(respuesta.data)
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  async function alternarFavorito() {
    if (!usuario) return pedirSesion()
    try {
      const url = `${urlReceta}/favorito`
      if (favorito) {
        await api.delete(url)
      } else {
        await api.put(url)
      }
      setFavorito(!favorito)
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  async function alternarPreparada() {
    if (!usuario) return pedirSesion()
    try {
      const url = `${urlReceta}/preparada`
      const respuesta = preparada.activo ? await api.delete(url) : await api.put(url)
      setPreparada(respuesta.data)
    } catch (error) {
      avisar(error.message, 'danger')
    }
  }

  function cambiarPorciones(cantidad) {
    const nuevas = porciones + cantidad
    if (nuevas < 1 || nuevas > 1000) return
    setPorciones(nuevas)
    enviarSenal('PORCIONES')
  }

  function abrirModoCocina() {
    setModoCocinaAbierto(true)
    enviarSenal('MODO_COCINA')
  }

  function verImagenEnGrande(imagen) {
    setImagenActiva(imagen)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function agregarFoto(foto) {
    setArchivos([...archivos, foto])
  }

  function quitarFoto(multimediaId) {
    setArchivos(archivos.filter((archivo) => archivo.multimediaId !== multimediaId))
  }

  return (
    <article className="detalle-receta pb-5">
      <BarraRuta receta={receta} verificada={verificada} />

      {receta.estado !== 'PUBLICADA' && (
        <Alert variant="warning">
          Esta receta está en estado {receta.estado}: solo usted la puede ver.
        </Alert>
      )}

      <Row className="g-4 g-xl-5 align-items-start">
        <Col lg={6}>
          <FotosDeLaReceta
            receta={receta}
            imagenes={imagenes}
            imagenPrincipal={imagenActiva ?? portada}
            meGusta={meGusta}
            onMeGusta={alternarMeGusta}
            onSeleccionar={setImagenActiva}
          />
        </Col>
        <Col lg={6} className="d-flex flex-column gap-3">
          <ResumenReceta
            receta={receta}
            porciones={porciones}
            esAutor={esAutor}
            meGusta={meGusta}
            favorito={favorito}
            verificada={verificada}
            onMeGusta={alternarMeGusta}
            onFavorito={alternarFavorito}
            onVerificada={setVerificada}
          />
        </Col>
      </Row>

      <Row className="g-4 g-xl-5 mt-2 align-items-start">
        <Col lg={5}>
          <PanelIngredientes
            receta={receta}
            ingredientes={ingredientes}
            porciones={porciones}
            onCambiarPorciones={cambiarPorciones}
            onModoCocina={abrirModoCocina}
          />
        </Col>
        <Col lg={7}>
          <ListaPasos
            receta={receta}
            esAutor={esAutor}
            preparada={preparada}
            onPreparada={alternarPreparada}
            onFotoSubida={agregarFoto}
          />
        </Col>
      </Row>

      <ModoCocina
        pasos={receta.pasos}
        titulo={receta.titulo}
        abierto={modoCocinaAbierto}
        onCerrar={() => setModoCocinaAbierto(false)}
      />

      {delAutor.length > 0 && (
        <GaleriaMultimedia
          titulo={receta.titulo}
          imagenes={imagenes}
          videos={videos}
          documentos={documentos}
          onSeleccionar={verImagenEnGrande}
          onAbrirDocumento={() => enviarSenal('DOCUMENTO')}
        />
      )}

      <FotosComunidad
        recetaId={receta.recetaId}
        fotos={deLaComunidad}
        esAutor={esAutor}
        onSubida={agregarFoto}
        onQuitada={quitarFoto}
      />

      <Comentarios receta={receta} esAutor={esAutor} />

      <RecetasRelacionadas categoria={receta.categoria} recetas={receta.relacionadas ?? []} />
    </article>
  )
}
