import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PaginaInicio from './pages/PaginaInicio';
import PaginaCatalogo from './pages/PaginaCatalogo';
import PaginaDetalle from './pages/PaginaDetalle';
import PaginaCarrito from './pages/PaginaCarrito';
import PaginaCheckout from './pages/PaginaCheckout';
import PaginaNoEncontrada from './pages/PaginaNoEncontrada';
import PaginaLogin from './pages/PaginaLogin';
import PaginaAdmin from './pages/PaginaAdmin';
import PaginaFormularioProducto from './pages/PaginaFormularioProducto';
import SoloEmpleados from './components/SoloEmpleados';
import type { NuevoProducto, Producto } from './types/Producto';
import type { ItemCarrito } from './types/Carrito';
import type { UsuarioSesion } from './types/Usuario';
import { obtenerProductos, crearProducto, actualizarProducto, eliminarProducto } from './services/productos';
import { agregarAlCarrito, cambiarCantidad, quitarDelCarrito, contarUnidades } from './utils/carrito';

const CLAVE_CARRITO = 'mascomarket-carrito';
const CLAVE_USUARIO = 'mascomarket-usuario';

function leerGuardado<T>(clave: string, valorInicial: T): T {
  try {
    const texto = localStorage.getItem(clave);
    return texto ? (JSON.parse(texto) as T) : valorInicial;
  } catch {
    return valorInicial;
  }
}


function App() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [carrito, setCarrito] = useState<ItemCarrito[]>(() => leerGuardado(CLAVE_CARRITO, []));
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(() => leerGuardado(CLAVE_USUARIO, null));
  const [aviso, setAviso] = useState('');

  // 1) Cargar los productos UNA vez, al abrir la app
  useEffect(() => {
    async function cargar() {
      try {
        setProductos(await obtenerProductos());
      } catch {
        setError('No se pudieron cargar los productos. ¿Está corriendo "npm run api"?');
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);


  useEffect(() => {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  }, [carrito]);


  useEffect(() => {
    if (usuario) localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    else localStorage.removeItem(CLAVE_USUARIO);
  }, [usuario]);


  useEffect(() => {
    if (!aviso) return;
    const temporizador = setTimeout(() => setAviso(''), 2500);
    return () => clearTimeout(temporizador);
  }, [aviso]);


  function manejarAgregar(producto: Producto, cantidad = 1) {
    setCarrito((anterior) => agregarAlCarrito(anterior, producto, cantidad));
    setAviso(`"${producto.nombre}" se agregó al carrito`);
  }

  function manejarCambiarCantidad(idProducto: number, cantidad: number) {
    setCarrito((anterior) => cambiarCantidad(anterior, idProducto, cantidad));
  }

  function manejarQuitar(idProducto: number) {
    setCarrito((anterior) => quitarDelCarrito(anterior, idProducto));
  }

  function vaciarCarrito() {
    setCarrito([]);
  }


  async function manejarFinalizarCompra() {
    const actualizados = await Promise.all(
      carrito.map(({ producto, cantidad }) => {
        const { id, ...datos } = producto;
        return actualizarProducto(id, { ...datos, stock: producto.stock - cantidad });
      }),
    );

    setProductos((anterior) => anterior.map((p) => actualizados.find((a) => a.id === p.id) ?? p));
    vaciarCarrito();
  }

  async function manejarCrear(datos: NuevoProducto) {
    const creado = await crearProducto(datos);
    setProductos((anterior) => [...anterior, creado]);
    setAviso(`Se creó "${creado.nombre}"`);
  }

  async function manejarActualizar(id: number, datos: NuevoProducto) {
    const actualizado = await actualizarProducto(id, datos);
    setProductos((anterior) => anterior.map((p) => (p.id === id ? actualizado : p)));
    setCarrito((anterior) => anterior.map((item) => (item.producto.id === id ? { ...item, producto: actualizado } : item)));
    setAviso(`Se actualizó "${actualizado.nombre}"`);
  }

  async function manejarEliminar(id: number) {
    await eliminarProducto(id);
    setProductos((anterior) => anterior.filter((p) => p.id !== id));
    setCarrito((anterior) => quitarDelCarrito(anterior, id));
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar cantidadCarrito={contarUnidades(carrito)} usuario={usuario} onCerrarSesion={() => setUsuario(null)} />

      <main className="flex-grow-1">
        {error && (
          <div className="container mt-3">
            <div className="alert alert-danger">{error}</div>
          </div>
        )}

        <Routes>
          <Route path="/" element={<PaginaInicio productos={productos} onAgregar={manejarAgregar} />} />
          <Route path="/productos" element={<PaginaCatalogo productos={productos} cargando={cargando} onAgregar={manejarAgregar} />} />
          <Route path="/producto/:id" element={<PaginaDetalle productos={productos} cargando={cargando} onAgregar={manejarAgregar} />} />
          <Route
            path="/carrito"
            element={
              <PaginaCarrito
                items={carrito}
                onCambiarCantidad={manejarCambiarCantidad}
                onQuitar={manejarQuitar}
                onVaciar={vaciarCarrito}
              />
            }
          />
          <Route path="/checkout" element={<PaginaCheckout items={carrito} usuario={usuario} onFinalizarCompra={manejarFinalizarCompra} />} />
          <Route path="/login" element={<PaginaLogin onIngresar={setUsuario} />} />

          <Route
            path="/admin"
            element={
              <SoloEmpleados usuario={usuario}>
                <PaginaAdmin productos={productos} onEliminar={manejarEliminar} />
              </SoloEmpleados>
            }
          />
          <Route
            path="/admin/nuevo"
            element={
              <SoloEmpleados usuario={usuario}>
                <PaginaFormularioProducto productos={productos} cargando={cargando} onCrear={manejarCrear} onActualizar={manejarActualizar} />
              </SoloEmpleados>
            }
          />
          <Route
            path="/admin/editar/:id"
            element={
              <SoloEmpleados usuario={usuario}>
                <PaginaFormularioProducto productos={productos} cargando={cargando} onCrear={manejarCrear} onActualizar={manejarActualizar} />
              </SoloEmpleados>
            }
          />

          <Route path="*" element={<PaginaNoEncontrada />} />
        </Routes>
      </main>

      <Footer />

      {aviso && (
        <div className="aviso-flotante">
          <div className="toast show align-items-center text-bg-success border-0" role="status">
            <div className="toast-body">✔ {aviso}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;