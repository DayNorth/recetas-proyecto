namespace Recetas.Api.Aplicacion.Dtos;

public record RecetaResumenDto(int RecetaId, string Titulo, string? Descripcion, string? Portada,
    string Categoria, string Dificultad, short TiempoPrepMin, int MeGusta,
    decimal? CalificacionPromedio, int TotalCalificaciones, string Estado, bool? Favorito = null);

public record ResultadoBusqueda(IReadOnlyList<RecetaResumenDto> Items, int Pagina, int Tamano, int Total, long? BusquedaId);

public record IngredienteRecetaDto(int IngredienteId, string Ingrediente, decimal Cantidad, short UnidadId,
    string Unidad, string? Nota);

public record PasoDto(short Numero, string Descripcion, string? Titulo, short DuracionMin);

/// <summary>SubidaPorId/SubidaPor tienen valor solo en fotos de la comunidad (no las subió el autor).</summary>
public record MultimediaDto(int MultimediaId, string Tipo, string Ruta, string? Descripcion, bool EsPortada,
    int? SubidaPorId = null, string? SubidaPor = null);

public record AutorDto(int UsuarioId, string Nombre);

public record RecetaDetalleDto(int RecetaId, string Titulo, string? Descripcion, short CategoriaId, string Categoria,
    short DificultadId, string Dificultad, short TiempoPrepMin, short PorcionesBase, string Origen, string Estado,
    DateTime FechaCreacion, AutorDto Autor,
    IReadOnlyList<IngredienteRecetaDto> Ingredientes, IReadOnlyList<PasoDto> Pasos, IReadOnlyList<MultimediaDto> Multimedia,
    int TotalMeGusta, int TotalFavoritos, decimal? CalificacionPromedio, int TotalCalificaciones,
    bool? MeGusta, bool? Favorito, int? MiCalificacion,
    string? Consejo, bool Verificada, bool EsTendencia, DateTime? FechaActualizacion, IReadOnlyList<string> Etiquetas,
    int TotalPreparadas, bool? LaPreparo, IReadOnlyList<RecetaResumenDto> Relacionadas, string? MiComentario = null);

public record IngredientesPorPorcionesDto(int RecetaId, int Porciones, int PorcionesBase,
    IReadOnlyList<IngredienteRecetaDto> Ingredientes);

public record RecetaCreadaDto(int RecetaId);
