namespace Recetas.Api.Aplicacion.Dtos;

public record ToggleDto(bool Activo, int Total);
public record FavoritoDto(int RecetaId, string Titulo, string? Portada, string? Categoria, short? TiempoPrepMin, bool Disponible, DateTime FechaFavorito);
public record RespuestaDto(int RespuestaId, int UsuarioId, string Usuario, string Texto, DateTime Fecha, bool EsAutorDeLaReceta);
public record ComentarioDto(int ComentarioId, int UsuarioId, string Usuario, short? Calificacion, string? Comentario, DateTime Fecha,
    int TotalUtil = 0, bool? MarcadoUtil = null, IReadOnlyList<RespuestaDto>? Respuestas = null);
public record ComentariosPage(IReadOnlyList<ComentarioDto> Items, int Pagina, int Tamano, int Total, decimal? Promedio, int TotalCalificaciones);
public record CompartirResponse(string Url, string? Enlace);
