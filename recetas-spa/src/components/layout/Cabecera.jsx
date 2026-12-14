import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import logoRecetas from '../../assets/logo.png'
import { useAuth } from '../../auth/AuthContext.jsx'
import BuscadorCabecera from './BuscadorCabecera.jsx'

const ENLACES_ADMIN = [
  ['/admin/categorias', 'Categorías'],
  ['/admin/moderacion', 'Moderación'],
  ['/admin/usuarios', 'Usuarios'],
  ['/admin/noticias', 'Noticias'],
  ['/admin/reportes', 'Reportes'],
  ['/admin/tablero', 'Tablero de decisiones'],
]

function EnlaceIndice({ to, end, children }) {
  return (
    <Nav.Link as={NavLink} to={to} end={end} className="indice-enlace">
      <span className="indice-texto">{children}</span>
    </Nav.Link>
  )
}

export default function Cabecera() {
  const { usuario, esAdmin, cerrarSesion } = useAuth()
  const { pathname } = useLocation()
  const navegar = useNavigate()

  const iniciales =
    `${usuario?.nombre?.[0] ?? ''}${usuario?.apellidos?.[0] ?? ''}`.toUpperCase() || 'U'

  const salir = async () => {
    await cerrarSesion()
    navegar('/')
  }

  return (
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
              <EnlaceIndice to="/" end>
                Catálogo
              </EnlaceIndice>
              <EnlaceIndice to="/noticias">Noticias</EnlaceIndice>
              {usuario && (
                <>
                  <EnlaceIndice to="/mis-recetas">Mis recetas</EnlaceIndice>
                  <EnlaceIndice to="/favoritos">Favoritos</EnlaceIndice>
                  <EnlaceIndice to="/listas">Mis listas</EnlaceIndice>
                </>
              )}
              {esAdmin && (
                <NavDropdown
                  id="menu-admin"
                  className={pathname.startsWith('/admin') ? 'admin-activo' : ''}
                  title={
                    <span className="indice-texto">
                      Administración
                      <i className="bi bi-chevron-down" aria-hidden="true" />
                    </span>
                  }
                >
                  {ENLACES_ADMIN.map(([ruta, texto]) => (
                    <NavDropdown.Item key={ruta} as={NavLink} to={ruta}>
                      {texto}
                    </NavDropdown.Item>
                  ))}
                </NavDropdown>
              )}
            </Nav>

            <div className="acciones-cabecera d-flex align-items-center gap-3">
              <BuscadorCabecera />
              <span className="separador-vertical d-none d-xl-block" aria-hidden="true" />
              {usuario ? (
                <>
                  <Link to="/recetas/nueva" className="boton-tinta">
                    <i className="bi bi-plus-lg" aria-hidden="true" />
                    Crear receta
                  </Link>
                  <NavDropdown
                    align="end"
                    id="menu-usuario"
                    className="menu-usuario"
                    title={
                      <>
                        <span className="monograma" aria-hidden="true">
                          {iniciales}
                        </span>
                        {usuario.nombre}
                        <i className="bi bi-chevron-down small text-muted" aria-hidden="true" />
                      </>
                    }
                  >
                    <NavDropdown.Header>
                      {usuario.rol === 'ADMIN' ? 'Administrador' : 'Usuario'}
                    </NavDropdown.Header>
                    <NavDropdown.Item as={NavLink} to="/perfil">
                      Mi perfil
                    </NavDropdown.Item>
                    <NavDropdown.Divider />
                    <NavDropdown.Item onClick={salir}>Cerrar sesión</NavDropdown.Item>
                  </NavDropdown>
                </>
              ) : (
                <>
                  <Link to="/login" className="enlace-texto">
                    Iniciar sesión
                  </Link>
                  <Link to="/registro" className="boton-contorno">
                    Crear cuenta
                  </Link>
                </>
              )}
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  )
}
