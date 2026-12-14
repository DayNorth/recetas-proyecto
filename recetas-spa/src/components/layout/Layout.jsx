import { Container } from 'react-bootstrap'
import { Outlet, useLocation } from 'react-router-dom'
import Cabecera from './Cabecera.jsx'
import FranjaSuperior from './FranjaSuperior.jsx'
import PiePagina from './PiePagina.jsx'

export default function Layout() {
  const { pathname } = useLocation()
  const claseMain = pathname === '/' ? 'app-main app-main-catalogo' : 'app-main'

  return (
    <div className="app-shell">
      <FranjaSuperior />
      <Cabecera />
      <Container as="main" className={claseMain} id="contenido-principal">
        <Outlet />
      </Container>
      <PiePagina />
    </div>
  )
}
