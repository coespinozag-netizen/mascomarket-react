import { Link } from 'react-router';

export default function PaginaNoEncontrada() {
  return (
    <div className="container py-5 text-center">
      <div className="display-1">🐾</div>
      <h1 className="display-4 fw-bold text-masco">404</h1>
      <p className="lead">Ups, esta página se escapó a pasear.</p>
      <Link to="/" className="btn btn-masco">Volver al inicio</Link>
    </div>
  );
}
