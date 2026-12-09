namespace Recetas.Api.Infraestructura.Persistencia.Entidades;

public class RecetaPreparada
{
    public int UsuarioId { get; set; }

    public int RecetaId { get; set; }

    public DateTime Fecha { get; set; }

    public virtual Receta Receta { get; set; } = null!;
}
