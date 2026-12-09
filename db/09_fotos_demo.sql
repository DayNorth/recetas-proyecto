-- Portadas de las 12 recetas de 03_seed_demo.sql: las fotos viven en recetas-spa/public/images/recetas.
-- Es idempotente: corrige las bases creadas cuando el seed apuntaba a archivos que no existían.
UPDATE receta_multimedia SET ruta = '/images/' || SUBSTRING(ruta FROM LENGTH('uploads/') + 1)
WHERE ruta LIKE 'uploads/recetas/%';
