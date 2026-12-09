-- =====================================================================
--  08 - Reportar y moderar respuestas a comentarios (RF-16, RF-19, RF-20)
--  Es idempotente: el servicio "migraciones" la corre en cada arranque, después de 07.
-- =====================================================================
BEGIN;

ALTER TABLE reportes_contenido ADD COLUMN IF NOT EXISTS respuesta_id INTEGER NULL;
ALTER TABLE reportes_contenido DROP CONSTRAINT IF EXISTS fk_rc_respuesta;
ALTER TABLE reportes_contenido ADD CONSTRAINT fk_rc_respuesta
    FOREIGN KEY (respuesta_id) REFERENCES respuestas_comentario(respuesta_id) ON DELETE CASCADE;
ALTER TABLE reportes_contenido DROP CONSTRAINT IF EXISTS chk_rc_objetivo;
ALTER TABLE reportes_contenido ADD CONSTRAINT chk_rc_objetivo CHECK (num_nonnulls(receta_id, comentario_id, respuesta_id) = 1);
CREATE UNIQUE INDEX IF NOT EXISTS uq_rc_pendiente_respuesta ON reportes_contenido(usuario_id, respuesta_id)
    WHERE estado = 'PENDIENTE' AND respuesta_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rc_respuesta ON reportes_contenido(respuesta_id) WHERE respuesta_id IS NOT NULL;

ALTER TABLE moderaciones ADD COLUMN IF NOT EXISTS respuesta_id INTEGER NULL;
ALTER TABLE moderaciones DROP CONSTRAINT IF EXISTS fk_mod_respuesta;
ALTER TABLE moderaciones ADD CONSTRAINT fk_mod_respuesta
    FOREIGN KEY (respuesta_id) REFERENCES respuestas_comentario(respuesta_id) ON DELETE CASCADE;
ALTER TABLE moderaciones DROP CONSTRAINT IF EXISTS chk_mod_objetivo;
ALTER TABLE moderaciones ADD CONSTRAINT chk_mod_objetivo CHECK (num_nonnulls(receta_id, comentario_id, respuesta_id) = 1);
CREATE INDEX IF NOT EXISTS idx_mod_respuesta ON moderaciones(respuesta_id) WHERE respuesta_id IS NOT NULL;

CREATE OR REPLACE VIEW vw_reportes_contenido_pendientes AS
SELECT rc.reporte_contenido_id,
       rc.fecha,
       rc.motivo,
       rc.descripcion,
       CASE WHEN rc.receta_id IS NOT NULL THEN 'RECETA' WHEN rc.comentario_id IS NOT NULL THEN 'COMENTARIO' ELSE 'RESPUESTA' END AS tipo_contenido,
       COALESCE(r.titulo::text, LEFT(c.comentario, 80), LEFT(rs.texto, 80), '(solo calificación)') AS contenido,
       CONCAT(u.nombre, ' ', u.apellidos) AS reportado_por
FROM reportes_contenido rc
JOIN usuarios u                    ON u.usuario_id = rc.usuario_id
LEFT JOIN recetas r                ON r.receta_id = rc.receta_id
LEFT JOIN comentarios c            ON c.comentario_id = rc.comentario_id
LEFT JOIN respuestas_comentario rs ON rs.respuesta_id = rc.respuesta_id
WHERE rc.estado = 'PENDIENTE'
ORDER BY rc.fecha;

COMMIT;
