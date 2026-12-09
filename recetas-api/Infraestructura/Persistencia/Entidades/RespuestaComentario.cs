namespace Recetas.Api.Infraestructura.Persistencia.Entidades;

public class RespuestaComentario
{
    public int RespuestaId { get; set; }

    public int ComentarioId { get; set; }

    public int UsuarioId { get; set; }

    public string Texto { get; set; } = null!;

    public bool Visible { get; set; }

    public DateTime Fecha { get; set; }

    public virtual Comentario Comentario { get; set; } = null!;

    public virtual Usuario Usuario { get; set; } = null!;
}
