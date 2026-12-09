using Recetas.Api.Aplicacion.Comun;
using Recetas.Api.Aplicacion.Dtos;

namespace Recetas.Api.Aplicacion.Puertos;

public record EstadisticaDeCalificaciones(decimal? Promedio, int Total);

public record ComentarioBasico(int ComentarioId, int RecetaId, int AutorId, bool Visible);

public record RespuestaBasica(int RespuestaId, int ComentarioId, int AutorId);

public interface IRepositorioDeInteracciones
{
    Task AgregueElMeGusta(int elUsuarioId, int laRecetaId, CancellationToken cancelacion);

    Task QuiteElMeGusta(int elUsuarioId, int laRecetaId, CancellationToken cancelacion);

    Task<int> CuenteLosMeGusta(int laRecetaId, CancellationToken cancelacion);

    Task AgregueElFavorito(int elUsuarioId, int laRecetaId, CancellationToken cancelacion);

    Task QuiteElFavorito(int elUsuarioId, int laRecetaId, CancellationToken cancelacion);

    Task<int> CuenteLosFavoritos(int laRecetaId, CancellationToken cancelacion);

    Task<Paginado<FavoritoDto>> ListeLosFavoritos(int elUsuarioId, SolicitudDePagina laPagina, CancellationToken cancelacion);

    Task<Paginado<ComentarioDto>> ListeLosComentariosVisibles(int laRecetaId, int? elUsuarioId, string elOrden,
        SolicitudDePagina laPagina, CancellationToken cancelacion);

    Task AgregueLaPreparacion(int elUsuarioId, int laRecetaId, CancellationToken cancelacion);

    Task QuiteLaPreparacion(int elUsuarioId, int laRecetaId, CancellationToken cancelacion);

    Task<int> CuenteLasPreparaciones(int laRecetaId, CancellationToken cancelacion);

    Task<ComentarioBasico?> BusqueElComentario(int elComentarioId, CancellationToken cancelacion);

    Task AgregueElUtil(int elUsuarioId, int elComentarioId, CancellationToken cancelacion);

    Task QuiteElUtil(int elUsuarioId, int elComentarioId, CancellationToken cancelacion);

    Task<int> CuenteLosUtiles(int elComentarioId, CancellationToken cancelacion);

    Task<RespuestaDto> AgregueLaRespuesta(int elComentarioId, int elUsuarioId, string elTexto, CancellationToken cancelacion);

    Task<RespuestaBasica?> BusqueLaRespuesta(int laRespuestaId, CancellationToken cancelacion);

    Task BorreLaRespuesta(int laRespuestaId, CancellationToken cancelacion);

    Task<EstadisticaDeCalificaciones> CalculeLasCalificaciones(int laRecetaId, CancellationToken cancelacion);

    Task<ComentarioDto> GuardeLaCalificacion(int elUsuarioId, int laRecetaId, short? laCalificacion, string? elTexto,
        CancellationToken cancelacion);

    Task BorreLaCalificacion(int elUsuarioId, int laRecetaId, CancellationToken cancelacion);

    Task AgregueElCompartido(int laRecetaId, int? elUsuarioId, short laRedId, CancellationToken cancelacion);

    Task AgregueLaInteraccion(int laRecetaId, int? elUsuarioId, string elTipo, CancellationToken cancelacion);
}
