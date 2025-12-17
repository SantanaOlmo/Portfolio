import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <div className="container">
        <Link className="navbar-brand" to="/">Portfolio</Link>
        <div>
          <Link className="nav-link" to="/projects">Proyectos</Link>
          <Link className="nav-link" to="/contact">Contacto</Link>
        </div>
      </div>
    </nav>
  );
}
