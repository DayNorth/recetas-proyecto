import { useEffect, useRef, useState } from 'react'
import { Container, Form, Nav, Navbar, NavDropdown } from 'react-bootstrap'
import "bootstrap-icons/font/bootstrap-icons.css";
import logoRecetas from '../assets/logo.png'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/client.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { useCarga } from '../hooks/useCarga.js'

const FECHA = new Intl.DateTimeFormat('es-CR', { weekday: 'long', day: 'numeric', month: 'long' })

// Enlace del índice de la cabecera (diseño Stitch "cabecera de revista").
function EnlaceIndice({ to, children, end }) {
  return (
    <Nav.Link as={NavLink} to={to} end={end} className="indice-enlace">
      <span className="indice-texto">{children}</span>
    </Nav.Link>
  )
}

// Layout principal: cabecera, contenido de las rutas y pie de página.
export default function Layout() {
  const { usuario, esAdmin, cerrarSesion } = useAuth()
  const { pathname } = useLocation()
  const esCatalogo = pathname === '/'
  const navegar = useNavigate()
  const [busqueda, setBusqueda] = useState('')
  const [buscando, setBuscando] = useState(false)
  const campoBusqueda = useRef(null)
  const total = useCarga(() => api.get('/api/recetas?tamano=1'), 'total-recetas')

  // Atajo "/" para buscar desde cualquier pantalla (salvo cuando ya se escribe en un campo).
  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key !== '/' || e.target.closest('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      setBuscando(true)
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [])
  useEffect(() => { if (buscando) campoBusqueda.current?.focus() }, [buscando])

  const salir = async () => {
    await cerrarSesion()
    navegar('/')
  }

  const buscar = (evento) => {
    evento.preventDefault()
    const termino = busqueda.trim()
    navegar(termino ? `/?q=${encodeURIComponent(termino)}` : '/')
    setBusqueda('')
    setBuscando(false)
  }

  const iniciales = `${usuario?.nombre?.[0] ?? ''}${usuario?.apellidos?.[0] ?? ''}`.toUpperCase() || 'U'

  return (
    <div className="app-shell">
      <style>{`
        .app-shell { min-height: 100vh; display: flex; flex-direction: column; background: var(--bs-body-bg); }
        /* Franja superior de la cabecera: lema, fecha y total de recetas (se va con el scroll) */
        .franja-superior { height: 32px; border-bottom: 1px solid #e7e3d8; background: #f6f4ee; font-size: 11px; letter-spacing: .16em; text-transform: uppercase; color: #5c6b63; white-space: nowrap; }
        .franja-superior .punto { display: inline-block; width: 6px; height: 6px; margin-right: .6rem; border-radius: 50%; background: #198754; vertical-align: middle; }
        .franja-superior em { font-family: var(--recetas-serif); font-size: 12.5px; letter-spacing: 0; text-transform: none; }
        .franja-superior .sep { margin-inline: .8rem; color: #d4cebe; }
        .franja-superior strong { font-weight: 600; color: #173126; }

        /* Fila principal: plana, papel, filete inferior; solo ella queda fija */
        .app-header { position: sticky; top: 0; z-index: 1030; background: #faf9f5; border-bottom: 1px solid #e7e3d8; }
        .app-navbar { min-height: 76px; padding-block: 0; background: transparent; }
        .marca { display: flex; align-items: center; gap: .85rem; margin-right: 2.5rem; padding: 0; text-decoration: none; }
        .marca img { width: 56px; height: 56px; padding: 2px; border: 1px solid rgba(23,49,38,.2); border-radius: 50%; background: #fff; object-fit: contain; transition: border-color .2s; }
        .marca:hover img { border-color: #173126; }
        .marca-nombre { display: block; font-family: var(--recetas-serif); font-size: 26px; font-weight: 600; line-height: 1; letter-spacing: -.02em; color: #173126; }
        .marca-lema { display: block; margin-top: 2px; font-family: var(--recetas-serif); font-size: 15px; font-style: italic; color: #198754; }

        /* Índice numerado: número pequeño en verde, texto serif, regla de tinta sobre el filete al estar activo */
        .indice .nav-link.indice-enlace, .indice .dropdown-toggle { position: relative; display: flex; flex-direction: column; justify-content: center; padding: .5rem 0; color: rgba(23,49,38,.8); white-space: nowrap; }
        .indice-numero { font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace; font-size: 10px; font-weight: 600; letter-spacing: .1em; line-height: 1; margin-bottom: 4px; color: #8a968f; transition: color .2s; }
        .indice-texto { font-family: var(--recetas-serif); font-size: 18px; font-weight: 500; line-height: 1.2; }
        .indice .nav-link:hover, .indice .nav-link.active, .indice .show > .dropdown-toggle { color: #173126; }
        .indice .nav-link:hover .indice-numero, .indice .nav-link.active .indice-numero, .indice .admin-activo .indice-numero { color: #198754; }
        .indice .dropdown-toggle::after { display: none; }
        .indice .dropdown-toggle .bi-chevron-down { margin-left: .35rem; font-size: 11px; color: #8a968f; }
        @media (min-width: 1200px) {
          .indice { gap: clamp(.9rem, 1.5vw, 2.25rem); align-self: stretch; }
          .indice .nav-link.indice-enlace, .indice .dropdown-toggle { height: 76px; padding: 4px 0 0; }
          .indice .nav-link.active::after, .indice .admin-activo > .dropdown-toggle::after { content: ''; display: block; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; margin: 0; border: 0; background: #173126; }
        }

        /* Lado derecho: búsqueda silenciosa, botón de tinta, monograma cuadrado */
        .buscar-disparador { display: inline-flex; align-items: center; gap: .6rem; height: 36px; padding: 0 .85rem; border: 1px solid #e7e3d8; border-radius: 4px; background: #f4f2ea80; color: #5c6b63; font-size: 13px; white-space: nowrap; transition: border-color .2s, color .2s; }
        .buscar-disparador:hover { border-color: rgba(23,49,38,.4); color: #173126; }
        .buscar-disparador kbd, .buscar-campo kbd { padding: 1px 6px; border: 1px solid #e7e3d8; border-radius: 3px; background: #faf9f5; color: #8a968f; font-size: 10px; box-shadow: none; }
        .buscar-campo { display: flex; align-items: center; gap: .5rem; width: 16rem; height: 36px; padding: 0 .75rem; border: 1px solid #173126; border-radius: 4px; background: #fff; }
        .buscar-campo .form-control { padding: 0; border: 0; background: none; box-shadow: none !important; font-size: 13px; }
        .separador-vertical { width: 1px; height: 24px; background: #e7e3d8; }
        .boton-tinta, .boton-contorno { display: inline-flex; align-items: center; gap: .4rem; height: 36px; padding: 0 1rem; border-radius: 4px !important; font-size: 13px; font-weight: 500; letter-spacing: .02em; text-decoration: none; white-space: nowrap; transition: background .2s, color .2s; }
        .boton-tinta { background: #173126; border: 1px solid #173126; color: #faf9f5; }
        .boton-tinta:hover { background: #12271e; color: #fff; }
        .boton-contorno { border: 1px solid #173126; color: #173126; }
        .boton-contorno:hover { background: #173126; color: #faf9f5; }
        .enlace-texto { font-size: 13px; font-weight: 500; color: #173126; text-decoration: none; white-space: nowrap; }
        .enlace-texto:hover { color: #198754; text-decoration: underline; text-underline-offset: 4px; }
        .menu-usuario .dropdown-toggle { display: flex; align-items: center; gap: .6rem; padding: 0; color: #173126; font-size: 13px; font-weight: 500; }
        .menu-usuario .dropdown-toggle::after { display: none; }
        .monograma { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid rgba(23,49,38,.4); border-radius: 4px; font-family: ui-monospace, 'SFMono-Regular', Menlo, monospace; font-size: 11px; font-weight: 600; letter-spacing: .08em; transition: border-color .2s; }
        .menu-usuario .dropdown-toggle:hover .monograma { border-color: #173126; }
        .app-header .dropdown-menu { margin-top: 0; padding: .35rem 0; border: 1px solid #e7e3d8; border-radius: 4px; background: #faf9f5; box-shadow: 0 10px 24px -8px rgba(23,49,38,.15); font-size: .875rem; }
        .app-header .dropdown-item { padding: .45rem 1rem; color: #173126; }
        .app-header .dropdown-item:hover, .app-header .dropdown-item.active { background: #efeee8; color: #173126; }
        .app-header .dropdown-header { font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: #8a968f; }
        .app-header .navbar-toggler { border: 1px solid #e7e3d8; border-radius: 4px; box-shadow: none; }
        .app-main { flex: 1 0 auto; width: 100%; padding-top: 2rem; padding-bottom: 4rem; }
        .app-footer { margin-top: auto; color: #dbe6df; background: #173126; }
        .footer-brand { color: #fff; font-weight: 800; }
        .footer-title { color: #fff; font-size: .9rem; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; }
        .footer-link { color: #dbe6df; text-decoration: none; }
        .footer-link:hover { color: #fff; text-decoration: underline; }
        .footer-bottom { border-top: 1px solid rgba(255,255,255,.14); }
        @media (max-width: 1319.98px) { .buscar-disparador kbd, .separador-vertical { display: none !important; } }
        @media (max-width: 1199.98px) {
          .app-navbar { padding-block: .6rem; }
          .marca img { width: 44px; height: 44px; }
          .marca-nombre { font-size: 22px; }
          .indice { padding-block: .75rem; border-top: 1px solid #e7e3d8; margin-top: .6rem; }
          .indice .nav-link.indice-enlace, .indice .dropdown-toggle { flex-direction: row; align-items: baseline; gap: .75rem; }
          .acciones-cabecera { padding: .75rem 0 .5rem; border-top: 1px solid #e7e3d8; flex-wrap: wrap; }
          .buscar-campo { width: 100%; }
        }
      `}</style>

      <div className="franja-superior d-none d-lg-block">
        <Container className="h-100 d-flex align-items-center justify-content-between">
          <span><span className="punto" aria-hidden="true" />Cocina · Comparte · Disfruta<span className="sep">|</span><em>Cuaderno de cocina de la comunidad</em></span>
          <span>
            {FECHA.format(new Date())}
            {total.datos && <><span className="sep">·</span><strong>{total.datos.total} recetas publicadas</strong></>}
          </span>
        </Container>
      </div>

      <header className="app-header">
        <Navbar expand="xl" className="app-navbar" aria-label="Navegación principal">
          <Container>
            <Navbar.Brand as={Link} to="/" className="marca">
              <img src={logoRecetas} alt="" width="56" height="56" />
              <span>
                <span className="marca-nombre">Recetas</span>
                <span className="marca-lema">con sabor</span>
              </span>
            </Navbar.Brand>
            <Navbar.Toggle aria-controls="menu-principal" aria-label="Abrir menú de navegación" />
            <Navbar.Collapse id="menu-principal">
              <Nav className="indice me-xl-auto">
                <EnlaceIndice to="/" end>Catálogo</EnlaceIndice>
                <EnlaceIndice to="/noticias">Noticias</EnlaceIndice>
                {usuario && (
                  <>
                    <EnlaceIndice to="/mis-recetas">Mis recetas</EnlaceIndice>
                    <EnlaceIndice to="/favoritos">Favoritos</EnlaceIndice>
                    <EnlaceIndice to="/listas">Mis listas</EnlaceIndice>
                  </>
                )}
                {esAdmin && (
                  <NavDropdown id="menu-admin" className={pathname.startsWith('/admin') ? 'admin-activo' : ''}
                    title={<><span className="indice-texto">Administración<i className="bi bi-chevron-down" aria-hidden="true" /></span></>}>
                    <NavDropdown.Item as={NavLink} to="/admin/categorias">Categorías</NavDropdown.Item>
                    <NavDropdown.Item as={NavLink} to="/admin/moderacion">Moderación</NavDropdown.Item>
                    <NavDropdown.Item as={NavLink} to="/admin/usuarios">Usuarios</NavDropdown.Item>
                    <NavDropdown.Item as={NavLink} to="/admin/noticias">Noticias</NavDropdown.Item>
                    <NavDropdown.Item as={NavLink} to="/admin/reportes">Reportes</NavDropdown.Item>
                    <NavDropdown.Item as={NavLink} to="/admin/tablero">Tablero de decisiones</NavDropdown.Item>
                  </NavDropdown>
                )}
              </Nav>

              <div className="acciones-cabecera d-flex align-items-center gap-3">
                {buscando ? (
                  <Form onSubmit={buscar} className="buscar-campo" role="search">
                    <i className="bi bi-search" aria-hidden="true" />
                    <Form.Control ref={campoBusqueda} type="search" placeholder="Buscar recetas…" aria-label="Buscar recetas"
                      value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
                      onBlur={() => !busqueda && setBuscando(false)} onKeyDown={(e) => e.key === 'Escape' && setBuscando(false)} />
                    <kbd>Enter</kbd>
                  </Form>
                ) : (
                  <button type="button" className="buscar-disparador" onClick={() => setBuscando(true)} aria-keyshortcuts="/">
                    <i className="bi bi-search" aria-hidden="true" />Buscar<kbd>/</kbd>
                  </button>
                )}
                <span className="separador-vertical d-none d-xl-block" aria-hidden="true" />
                {usuario ? (
                  <>
                    <Link to="/recetas/nueva" className="boton-tinta"><i className="bi bi-plus-lg" aria-hidden="true" />Crear receta</Link>
                    <NavDropdown align="end" id="menu-usuario" className="menu-usuario"
                      title={<><span className="monograma" aria-hidden="true">{iniciales}</span>{usuario.nombre}<i className="bi bi-chevron-down small text-muted" aria-hidden="true" /></>}>
                      <NavDropdown.Header>{usuario.rol === 'ADMIN' ? 'Administrador' : 'Usuario'}</NavDropdown.Header>
                      <NavDropdown.Item as={NavLink} to="/perfil">Mi perfil</NavDropdown.Item>
                      <NavDropdown.Divider />
                      <NavDropdown.Item onClick={salir}>Cerrar sesión</NavDropdown.Item>
                    </NavDropdown>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="enlace-texto">Iniciar sesión</Link>
                    <Link to="/registro" className="boton-contorno">Crear cuenta</Link>
                  </>
                )}
              </div>
            </Navbar.Collapse>
          </Container>
        </Navbar>
      </header>

      <Container
        as="main"
        className={`app-main${esCatalogo ? ' app-main-catalogo' : ''}`}
        id="contenido-principal"
      >
        <Outlet />
      </Container>

      <footer className="app-footer" aria-label="Pie de página">
        <Container className="py-4">
          <div className="row g-4">
            <div className="col-12 col-lg-5">
              <div className="footer-brand d-flex align-items-center gap-2 mb-3">
                <img
                  src={logoRecetas}
                  alt="Logo Recetas"
                  width="64"
                  height="64"
                  className="rounded object-fit-contain bg-white p-1"
                />
                <div className="d-flex flex-column lh-1">
                  <span className="fw-normal fs-6 text-white">Descubra, comparta y guarde recetas para disfrutar la cocina todos los días.</span>
                </div>
              </div>
            </div>
            <div className="col-6 col-lg-2">
              <div className="footer-title mb-3">Explorar</div>
              <Nav className="flex-column gap-2">
                <Link className="footer-link" to="/">Catálogo</Link>
                <Link className="footer-link" to="/noticias">Noticias</Link>
                {usuario && <Link className="footer-link" to="/favoritos">Favoritos</Link>}
                {usuario && <Link className="footer-link" to="/listas">Mis listas</Link>}
              </Nav>
            </div>
            <div className="col-6 col-lg-2">
              <div className="footer-title mb-3">Mi cuenta</div>
              <Nav className="flex-column gap-2">
                {usuario ? (
                  <>
                    <Link className="footer-link" to="/perfil">Mi perfil</Link>
                    <Link className="footer-link" to="/mis-recetas">Mis recetas</Link>
                  </>
                ) : (
                  <>
                    <Link className="footer-link" to="/login">Iniciar sesión</Link>
                    <Link className="footer-link" to="/registro">Registrarse</Link>
                  </>
                )}
              </Nav>
            </div>
            <div className="col-12 col-lg-3">
              <div className="footer-title mb-3">Comunidad</div>
              <p className="mb-0 small">Comparta sus mejores recetas y descubra nuevas ideas de otros amantes de la cocina.</p>
            </div>
          </div>
          <div className="footer-bottom mt-4 pt-4 d-flex flex-column flex-md-row justify-content-between gap-2 small">
            <span>© {new Date().getFullYear()} Recetas. Todos los derechos reservados.</span>
            <span>Hecho con cariño para quienes disfrutan cocinar.</span>
          </div>
        </Container>
      </footer>
    </div>
  )
}
