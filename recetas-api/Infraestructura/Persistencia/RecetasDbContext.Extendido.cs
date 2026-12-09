using Microsoft.EntityFrameworkCore;
using Recetas.Api.Infraestructura.Persistencia.Entidades;

namespace Recetas.Api.Infraestructura.Persistencia;

// Mapeo de lo que agregan db/07_detalle_receta_extendido.sql y db/08_moderacion_respuestas.sql; se deja aparte del contexto generado.
public partial class RecetasDbContext
{
    public virtual DbSet<Etiqueta> Etiquetas { get; set; }

    public virtual DbSet<RecetaPreparada> RecetasPreparadas { get; set; }

    public virtual DbSet<ComentarioMeGusta> ComentariosMeGusta { get; set; }

    public virtual DbSet<RespuestaComentario> RespuestasComentario { get; set; }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<RecetaPaso>(entity =>
        {
            entity.Property(e => e.Titulo).HasMaxLength(80).HasColumnName("titulo");
            entity.Property(e => e.DuracionMin).HasColumnName("duracion_min");
        });

        modelBuilder.Entity<Receta>(entity =>
        {
            entity.Property(e => e.Consejo).HasMaxLength(500).HasColumnName("consejo");
            entity.Property(e => e.Verificada).HasColumnName("verificada");

            entity.HasMany(d => d.Etiquetas).WithMany(p => p.Recetas)
                .UsingEntity<Dictionary<string, object>>("RecetaEtiqueta",
                    r => r.HasOne<Etiqueta>().WithMany().HasForeignKey("EtiquetaId").HasConstraintName("fk_re_etiqueta"),
                    l => l.HasOne<Receta>().WithMany().HasForeignKey("RecetaId").HasConstraintName("fk_re_receta"),
                    j =>
                    {
                        j.HasKey("RecetaId", "EtiquetaId").HasName("receta_etiquetas_pkey");
                        j.ToTable("receta_etiquetas");
                        j.IndexerProperty<int>("RecetaId").HasColumnName("receta_id");
                        j.IndexerProperty<short>("EtiquetaId").HasColumnName("etiqueta_id");
                    });
        });

        modelBuilder.Entity<RecetaMultimedia>(entity =>
        {
            entity.Property(e => e.UsuarioId).HasColumnName("usuario_id");
            entity.HasOne(d => d.Usuario).WithMany()
                .HasForeignKey(d => d.UsuarioId)
                .HasConstraintName("fk_multimedia_usuario");
        });

        modelBuilder.Entity<Etiqueta>(entity =>
        {
            entity.HasKey(e => e.EtiquetaId).HasName("etiquetas_pkey");
            entity.ToTable("etiquetas");
            entity.Property(e => e.EtiquetaId).HasColumnName("etiqueta_id");
            entity.Property(e => e.Nombre).HasMaxLength(40).HasColumnName("nombre");
        });

        modelBuilder.Entity<RecetaPreparada>(entity =>
        {
            entity.HasKey(e => new { e.UsuarioId, e.RecetaId }).HasName("recetas_preparadas_pkey");
            entity.ToTable("recetas_preparadas");
            entity.Property(e => e.UsuarioId).HasColumnName("usuario_id");
            entity.Property(e => e.RecetaId).HasColumnName("receta_id");
            entity.Property(e => e.Fecha).HasDefaultValueSql("CURRENT_TIMESTAMP").HasColumnName("fecha");
            entity.HasOne(d => d.Receta).WithMany(p => p.Preparaciones)
                .HasForeignKey(d => d.RecetaId)
                .HasConstraintName("fk_prep_receta");
        });

        modelBuilder.Entity<ComentarioMeGusta>(entity =>
        {
            entity.HasKey(e => new { e.UsuarioId, e.ComentarioId }).HasName("comentario_me_gusta_pkey");
            entity.ToTable("comentario_me_gusta");
            entity.Property(e => e.UsuarioId).HasColumnName("usuario_id");
            entity.Property(e => e.ComentarioId).HasColumnName("comentario_id");
            entity.Property(e => e.Fecha).HasDefaultValueSql("CURRENT_TIMESTAMP").HasColumnName("fecha");
            entity.HasOne(d => d.Comentario).WithMany(p => p.MeGusta)
                .HasForeignKey(d => d.ComentarioId)
                .HasConstraintName("fk_cmg_comentario");
        });

        modelBuilder.Entity<RespuestaComentario>(entity =>
        {
            entity.HasKey(e => e.RespuestaId).HasName("respuestas_comentario_pkey");
            entity.ToTable("respuestas_comentario");
            entity.Property(e => e.RespuestaId).HasColumnName("respuesta_id");
            entity.Property(e => e.ComentarioId).HasColumnName("comentario_id");
            entity.Property(e => e.UsuarioId).HasColumnName("usuario_id");
            entity.Property(e => e.Texto).HasMaxLength(500).HasColumnName("texto");
            entity.Property(e => e.Visible).HasDefaultValue(true).HasColumnName("visible");
            entity.Property(e => e.Fecha).HasDefaultValueSql("CURRENT_TIMESTAMP").HasColumnName("fecha");
            entity.HasOne(d => d.Comentario).WithMany(p => p.Respuestas)
                .HasForeignKey(d => d.ComentarioId)
                .HasConstraintName("fk_resp_comentario");
            entity.HasOne(d => d.Usuario).WithMany()
                .HasForeignKey(d => d.UsuarioId)
                .HasConstraintName("fk_resp_usuario");
        });

        modelBuilder.Entity<ReporteContenido>(entity =>
        {
            entity.Property(e => e.RespuestaId).HasColumnName("respuesta_id");
            entity.HasOne(d => d.Respuesta).WithMany()
                .HasForeignKey(d => d.RespuestaId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("fk_rc_respuesta");
        });

        modelBuilder.Entity<Moderacion>(entity => entity.Property(e => e.RespuestaId).HasColumnName("respuesta_id"));
    }
}
