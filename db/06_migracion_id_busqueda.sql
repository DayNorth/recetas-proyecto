-- Para bases creadas antes del cambio de nombre. Es idempotente: el servicio "migraciones" la corre en cada arranque.
BEGIN;

DO $$
DECLARE
    la_tabla TEXT;
BEGIN
    FOR la_tabla IN
        SELECT table_name FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name IN ('busquedas', 'visitas_receta') AND column_name = 'busqueda_id'
    LOOP
        EXECUTE format('ALTER TABLE %I RENAME COLUMN busqueda_id TO id_busqueda', la_tabla);
    END LOOP;
END $$;

CREATE OR REPLACE FUNCTION sp_reporte_recetas_mas_buscadas(p_inicio DATE, p_fin DATE, p_limite INT)
RETURNS TABLE (receta_id INT, titulo VARCHAR, categoria VARCHAR,
               visitas_desde_busqueda BIGINT, terminos_distintos BIGINT)
LANGUAGE sql STABLE AS $$
    SELECT r.receta_id, r.titulo, c.nombre,
           COUNT(v.visita_id),
           COUNT(DISTINCT LOWER(TRIM(b.termino)))
    FROM visitas_receta v
    JOIN busquedas b  ON b.id_busqueda = v.id_busqueda
    JOIN recetas r    ON r.receta_id = v.receta_id
    JOIN categorias c ON c.categoria_id = r.categoria_id
    WHERE v.fecha >= p_inicio::timestamp AT TIME ZONE 'America/Costa_Rica'
      AND v.fecha <  (p_fin + 1)::timestamp AT TIME ZONE 'America/Costa_Rica'
    GROUP BY r.receta_id, r.titulo, c.nombre
    ORDER BY 4 DESC, 5 DESC, 2
    LIMIT p_limite;
$$;

COMMIT;
