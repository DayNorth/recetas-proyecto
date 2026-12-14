# Recetas con Sabor

Plataforma web para publicar, buscar y comentar recetas de cocina, con panel de administración, moderación de contenido y reportes de actividad.

Proyecto final del curso **Programación y Servicios Web**, ULACIT.

![.NET](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

---

## Contenido

- [Funcionalidades](#funcionalidades)
- [Arquitectura](#arquitectura)
- [Tecnologías](#tecnologías)
- [Inicio rápido](#inicio-rápido)
- [Usuarios de prueba](#usuarios-de-prueba)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Base de datos](#base-de-datos)
- [Documentación del API](#documentación-del-api)
- [Desarrollo local](#desarrollo-local)
- [Entregables](#entregables)

---

## Funcionalidades

**Visitantes**
- Catálogo de recetas con búsqueda, filtros (categoría, dificultad, tiempo, ingredientes, video) y paginación.
- Detalle de receta: ingredientes escalables por porciones, pasos, galería, modo cocina y recetas relacionadas.
- Noticias publicadas por la administración.

**Usuarios registrados**
- Crear, editar y eliminar recetas propias con imágenes y video.
- Me gusta, favoritos, calificaciones, comentarios y respuestas.
- Listas de compras generadas a partir de las recetas.
- Fotos de la comunidad y denuncia de contenido inapropiado.
- Perfil personal.

**Administradores**
- Tablero de decisiones con indicadores y hallazgos.
- Reportes de actividad con gráficos y descarga en CSV, XLSX y PDF.
- Moderación de denuncias, con historial y restauración de contenido.
- Gestión de usuarios, categorías y noticias.

---

## Arquitectura

```
┌──────────────────┐   /api   ┌──────────────────┐   SQL   ┌──────────────────┐
│   recetas-spa    │ ───────► │   recetas-api    │ ──────► │    PostgreSQL    │
│ React + Vite     │          │ ASP.NET Core 10  │         │       18         │
│ (nginx :8080)    │ ◄─────── │ (:5000)          │ ◄────── │    (:5433)       │
└──────────────────┘   JSON   └──────────────────┘         └──────────────────┘
```

- **API:** arquitectura hexagonal (Dominio, Aplicación, Infraestructura, Presentación). Una prueba automatizada verifica que las dependencias entre capas se respeten. Detalle en [recetas-api/ARQUITECTURA.md](recetas-api/ARQUITECTURA.md).
- **SPA:** aplicación de una sola página que consume el API REST con axios y autenticación JWT.
- **Base de datos:** modelo relacional definido en scripts SQL (fuente de verdad), con procedimientos almacenados para los reportes.

---

## Tecnologías

| Capa | Tecnologías |
|------|-------------|
| Frontend | React 19, React Router 7, React Bootstrap 2, Bootstrap Icons, Recharts, axios, Vite 8 |
| Backend | ASP.NET Core 10, Entity Framework Core 10, Npgsql, JWT, BCrypt, QuestPDF, ClosedXML |
| Base de datos | PostgreSQL 18 |
| Infraestructura | Docker Compose, nginx |
| Calidad | xUnit (pruebas unitarias y de arquitectura), Prettier |

---

## Inicio rápido

### Requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (o Docker Engine con Compose).
- Para desarrollar fuera de Docker: SDK de .NET 10 y Node.js 22.

### Levantar el entorno

```powershell
docker compose up -d --build
```

La primera vez se crea la base de datos y se cargan automáticamente los datos y las fotos de ejemplo. No se requiere configuración adicional.

| Servicio | Dirección |
|----------|-----------|
| Aplicación web | http://localhost:8080 |
| API (estado) | http://localhost:5000/api/health |
| Documentación del API | http://localhost:5000/scalar |
| PostgreSQL | `localhost:5433` · usuario `recetas` · base `recetas_db` |

Para verificar la instalación abra http://localhost:8080/estado: debe mostrar PostgreSQL 18, 29 tablas, 52 recetas y 4 usuarios.

### Comandos útiles

```powershell
docker compose ps                  # estado de los servicios
docker compose logs -f recetas-api # registros del API
docker compose down                # detiene los servicios (conserva los datos)
docker compose down -v             # detiene y BORRA la base; se recarga desde cero al volver a levantar
```

---

## Usuarios de prueba

| Correo | Contraseña | Rol |
|--------|-----------|-----|
| `admin@recetas.com` | `Admin123*` | ADMIN |
| `maria@correo.com` | `Maria123*` | USUARIO |
| `jose@correo.com` | `Jose123*` | USUARIO |
| `usuario1@demo.com` | `Usuario123*` | USUARIO |

> **Nota:** son credenciales exclusivas de desarrollo. Las credenciales de la base y la clave del JWT tienen valores por defecto en `docker-compose.yml` y se pueden reemplazar con un archivo `.env` (ver `.env.example`).

---

## Estructura del repositorio

```
.
├── db/                 Scripts SQL: esquema, datos de ejemplo y migraciones
├── recetas-api/        API REST en ASP.NET Core 10
│   ├── Dominio/        Reglas y vocabulario del negocio
│   ├── Aplicacion/     Casos de uso, puertos y DTOs
│   ├── Infraestructura/ Persistencia, seguridad, archivos y reportes
│   ├── Presentacion/   Controladores, filtros y middleware
│   ├── http/           Ejemplos de peticiones por endpoint
│   └── recetas-api.Tests/
├── recetas-spa/        Aplicación web en React
│   └── src/
│       ├── api/        Cliente axios
│       ├── auth/       Contexto de sesión
│       ├── components/ Componentes reutilizables
│       ├── hooks/      Hooks personalizados
│       ├── pages/      Pantallas (incluye admin/)
│       └── styles/     Hojas de estilo
├── entregables/        Diagramas y documentos
└── docker-compose.yml  Orquestación del entorno local
```

---

## Base de datos

Los scripts de `db/` son la fuente de verdad del modelo (no se usan migraciones de EF Core).

| Script | Contenido | Cuándo se ejecuta |
|--------|-----------|-------------------|
| `01_schema.sql` | Tablas, restricciones, índices y procedimientos | Al crear la base |
| `02_seed_catalogos.sql` | Catálogos y usuarios base | Al crear la base |
| `03_seed_demo.sql` | 12 recetas y 6 meses de actividad simulada | Al crear la base |
| `04_seed_pruebas.sql` | Recetas para probar casos de falla | Manual (opcional) |
| `05_seed_themealdb_es.sql` | 40 recetas de TheMealDB traducidas al español | Al crear la base |
| `06` a `09` | Migraciones incrementales | En cada `docker compose up` |

- Las migraciones `06` a `09` son idempotentes: una base existente se actualiza sin perder datos.
- Las fotos de las 12 recetas de ejemplo están en `recetas-spa/public/images/recetas` (autores y licencias en `CREDITOS.txt`). Las otras 40 se cargan desde TheMealDB y requieren conexión a internet.
- El seed de TheMealDB se genera a partir de `db/data/themealdb_es.json` con `node db/data/generar_seed.mjs`.

Ejecutar un script en una base ya creada:

```powershell
docker compose exec db psql -U recetas -d recetas_db -f /seeds/05_seed_themealdb_es.sql
docker compose exec db psql -U recetas -d recetas_db -f /seeds/04_seed_pruebas.sql
```

Consultar la base manualmente con `docker compose exec db psql -U recetas -d recetas_db` o con DBeaver en `localhost:5433`. Ejemplo de reporte:

```sql
SELECT * FROM sp_reporte_mas_vistas('2026-05-01', '2026-10-31', 5);
```

---

## Documentación del API

- Documentación interactiva (OpenAPI + Scalar): http://localhost:5000/scalar
- Ejemplos de cada endpoint: [`recetas-api/http/`](recetas-api/http/)
- Los errores siguen el formato estándar `ProblemDetails` (RFC 9457).

---

## Desarrollo local

Para trabajar sin reconstruir los contenedores:

```powershell
docker compose up -d db                   # solo la base de datos
cd recetas-api; dotnet run                # API en el puerto indicado en launchSettings
cd recetas-spa; npm install; npm run dev  # http://localhost:5173 (el proxy envía /api a localhost:5000)
```

Comandos del frontend:

```powershell
npm run build         # compilación de producción
npm run format        # formatea el código con Prettier
npm run format:check  # verifica el formato
```

Pruebas del backend:

```powershell
dotnet test recetas-api/recetas-api.Tests
```

---

## Entregables

Carpeta [`entregables/`](entregables/):

- **Diagramas** (`.png` y `.svg`): entidad-relación, flujo y casos de uso.
- **Documentos:** arquitectura de la solución y plan de implementación.
