import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SoloEmpleados from './components/SoloEmpleados';
import RequiereSesion from './components/RequiereSesion';
import PaginaInicio from './pages/PaginaInicio';
import PaginaCatalogo from './pages/PaginaCatalogo';
import PaginaDetalle from './pages/PaginaDetalle';
import PaginaCarrito from './pages/PaginaCarrito';
import PaginaCheckout from './pages/PaginaCheckout';
import PaginaMisCompras from './pages/PaginaMisCompras';
import PaginaNoEncontrada from './pages/PaginaNoEncontrada';
import PaginaLogin from './pages/PaginaLogin';
import PaginaAdmin from './pages/PaginaAdmin';
import PaginaFormularioProducto from './pages/PaginaFormularioProducto';
import type { Categoria, NuevoProducto, Producto } from './types/Producto';
import type { ItemCarrito } from './types/Carrito';
import type { UsuarioSesion } from './types/Usuario';
import type { DatosDespacho, Orden } from './types/Orden';
import { obtenerProductos, obtenerCategorias, crearProducto, actualizarProducto, eliminarProducto } from './services/productos';
import { obtenerUsuarioActual, cerrarSesion } from './services/auth';
import { crearOrden } from './services/ordenes';
import { obtenerToken } from './services/api';
import { agregarAlCarrito, cambiarCantidad, quitarDelCarrito, contarUnidades } from './utils/carrito';

const CLAVE_CARRITO = 'mascomarket-carrito';

function leerCarrito(): ItemCarrito[] {
  try {
    const texto = localStorage.getItem(CLAVE_CARRITO);
    return texto ? (JSON.parse(texto) as ItemCarrito[]) : [];
  } catch {
    return [];
  }
}

function App() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [carrito, setCarrito] = useState<ItemCarrito[]>(leerCarrito);
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);

  const [verificandoSesion, setVerificandoSesion] = useState(() => obtenerToken() !== null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    async function cargar() {
      try {
        const [listaProductos, listaCategorias] = await Promise.all([obtenerProductos(), obtenerCategorias()]);
        setProductos(listaProductos);
        setCategorias(listaCategorias);
      } catch {
        setError('No se pudieron cargar los productos. ¿Está corriendo el backend?');
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  useEffect(() => {
    if (!obtenerToken()) return;
    obtenerUsuarioActual()
      .then(setUsuario)
      .catch(() => cerrarSesion())
      .finally(() => setVerificandoSesion(false));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch {
    }
  }, [carrito]);

  useEffect(() => {
    if (!aviso) return;
    const temporizador = setTimeout(() => setAviso(''), 2500);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  function manejarIngreso(u: UsuarioSesion) {
    setUsuario(u);
    setAviso(`¡Hola, ${u.nombre}!`);
  }

  function manejarCerrarSesion() {
    cerrarSesion();
    setUsuario(null);
  }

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

  async function manejarFinalizarCompra(despacho: DatosDespacho): Promise<Orden> {
    const orden = await crearOrden({
      ...despacho,
      items: carrito.map(({ producto, cantidad }) => ({ productoId: producto.id, cantidad })),
    });
    vaciarCarrito();
    setProductos(await obtenerProductos());
    return orden;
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
      <header>
        <Navbar cantidadCarrito={contarUnidades(carrito)} usuario={usuario} onCerrarSesion={manejarCerrarSesion} />
      </header>

      <main className="flex-grow-1">
        {error && (
          <div className="container mt-3">
            <div className="alert alert-danger" role="alert">{error}</div>
          </div>
        )}

        <Routes>
          <Route path="/" element={<PaginaInicio productos={productos} categorias={categorias} onAgregar={manejarAgregar} />} />
          <Route
            path="/productos"
            element={<PaginaCatalogo productos={productos} categorias={categorias} cargando={cargando} onAgregar={manejarAgregar} />}
          />
          <Route path="/producto/:id" element={<PaginaDetalle productos={productos} cargando={cargando} onAgregar={manejarAgregar} />} />
          <Route
            path="/carrito"
            element={
              <PaginaCarrito items={carrito} onCambiarCantidad={manejarCambiarCantidad} onQuitar={manejarQuitar} onVaciar={vaciarCarrito} />
            }
          />
          <Route path="/login" element={<PaginaLogin onIngresar={manejarIngreso} />} />

          <Route
            path="/checkout"
            element={
              <RequiereSesion usuario={usuario} verificando={verificandoSesion}>
                <PaginaCheckout items={carrito} usuario={usuario} onFinalizarCompra={manejarFinalizarCompra} />
              </RequiereSesion>
            }
          />
          <Route
            path="/mis-compras"
            element={
              <RequiereSesion usuario={usuario} verificando={verificandoSesion}>
                <PaginaMisCompras />
              </RequiereSesion>
            }
          />

          <Route
            path="/admin"
            element={
              <SoloEmpleados usuario={usuario} verificando={verificandoSesion}>
                <PaginaAdmin productos={productos} onEliminar={manejarEliminar} />
              </SoloEmpleados>
            }
          />
          <Route
            path="/admin/nuevo"
            element={
              <SoloEmpleados usuario={usuario} verificando={verificandoSesion}>
                <PaginaFormularioProducto productos={productos} categorias={categorias} cargando={cargando} onCrear={manejarCrear} onActualizar={manejarActualizar} />
              </SoloEmpleados>
            }
          />
          <Route
            path="/admin/editar/:id"
            element={
              <SoloEmpleados usuario={usuario} verificando={verificandoSesion}>
                <PaginaFormularioProducto productos={productos} categorias={categorias} cargando={cargando} onCrear={manejarCrear} onActualizar={manejarActualizar} />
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
