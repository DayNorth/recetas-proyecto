namespace Recetas.Api.Infraestructura.Persistencia.Entidades;

public class Etiqueta
{
    public short EtiquetaId { get; set; }

    public string Nombre { get; set; } = null!;

    public virtual ICollection<Receta> Recetas { get; set; } = new List<Receta>();
}
