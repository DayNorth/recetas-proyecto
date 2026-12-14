// Devuelve la URL de una imagen o archivo.
// Los archivos subidos por usuarios están en /uploads; las URL completas y /images/... se usan tal cual.
export function urlArchivo(ruta) {
  if (!ruta) return null
  if (ruta.startsWith('http') || ruta.startsWith('/')) return ruta
  return `/uploads/${ruta}`
}
