import { Container, Nav } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import logoRecetas from '../../assets/logo.png'
import { useAuth } from '../../auth/AuthContext.jsx'

export default function PiePagina() {
  const { usuario } = useAuth()

  return (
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
              <span className="fw-normal fs-6 text-white lh-1">
                Descubra, comparta y guarde recetas para disfrutar la cocina todos los días.
              </span>
            </div>
          </div>

          <div className="col-6 col-lg-2">
            <div className="footer-title mb-3">Explorar</div>
            <Nav className="flex-column gap-2">
              <Link className="footer-link" to="/">
                Catálogo
              </Link>
              <Link className="footer-link" to="/noticias">
                Noticias
              </Link>
              {usuario && (
                <>
                  <Link className="footer-link" to="/favoritos">
                    Favoritos
                  </Link>
                  <Link className="footer-link" to="/listas">
                    Mis listas
                  </Link>
                </>
              )}
            </Nav>
          </div>

          <div className="col-6 col-lg-2">
            <div className="footer-title mb-3">Mi cuenta</div>
            <Nav className="flex-column gap-2">
              {usuario ? (
                <>
                  <Link className="footer-link" to="/perfil">
                    Mi perfil
                  </Link>
                  <Link className="footer-link" to="/mis-recetas">
                    Mis recetas
                  </Link>
                </>
              ) : (
                <>
                  <Link className="footer-link" to="/login">
                    Iniciar sesión
                  </Link>
                  <Link className="footer-link" to="/registro">
                    Registrarse
                  </Link>
                </>
              )}
            </Nav>
          </div>

          <div className="col-12 col-lg-3">
            <div className="footer-title mb-3">Comunidad</div>
            <p className="mb-0 small">
              Comparta sus mejores recetas y descubra nuevas ideas de otros amantes de la cocina.
            </p>
          </div>
        </div>

        <div className="footer-bottom mt-4 pt-4 d-flex flex-column flex-md-row justify-content-between gap-2 small">
          <span>© {new Date().getFullYear()} Recetas. Todos los derechos reservados.</span>
          <span>Hecho con cariño para quienes disfrutan cocinar.</span>
        </div>
      </Container>
    </footer>
  )
}
