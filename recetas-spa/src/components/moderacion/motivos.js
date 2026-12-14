export const MOTIVOS = [
  { valor: 'SPAM', texto: 'Spam o publicidad' },
  { valor: 'OFENSIVO', texto: 'Contenido ofensivo' },
  { valor: 'INCORRECTO', texto: 'Información incorrecta o peligrosa' },
  { valor: 'DERECHOS_AUTOR', texto: 'Copia sin permiso' },
  { valor: 'OTRO', texto: 'Otro motivo' },
]

export function textoDelMotivo(valor) {
  const motivo = MOTIVOS.find((m) => m.valor === valor)
  return motivo ? motivo.texto : valor
}
