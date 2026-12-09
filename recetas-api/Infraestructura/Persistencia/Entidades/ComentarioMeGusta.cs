namespace Recetas.Api.Infraestructura.Persistencia.Entidades;

public class ComentarioMeGusta
{
    public int UsuarioId { get; set; }

    public int ComentarioId { get; set; }

    public DateTime Fecha { get; set; }

    public virtual Comentario Comentario { get; set; } = null!;
}
