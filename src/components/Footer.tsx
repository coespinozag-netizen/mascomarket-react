export default function Footer() {
  const anio = new Date().getFullYear();

  return (
    <footer className="footer mt-5 py-4">
      <div className="container">
        <div className="row gy-3">
          <div className="col-12 col-md-4">
            <h5 className="brand-name">MascoMarket</h5>
            <p className="small mb-0">Todo para consentir a tu compañero fiel, con envíos a todo el país.</p>
          </div>
          <div className="col-12 col-md-4">
            <h6>Contacto</h6>
            <p className="small mb-0">
              contacto@mascomarket.cl
              <br />
              +56 9 1234 5678
            </p>
          </div>
          <div className="col-12 col-md-4">
            <h6>Horario de atención</h6>
            <p className="small mb-0">Lunes a sábado, 9:00 a 19:00</p>
          </div>
        </div>
        <hr />
        <p className="small text-center mb-0">&copy; {anio} MascoMarket. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
