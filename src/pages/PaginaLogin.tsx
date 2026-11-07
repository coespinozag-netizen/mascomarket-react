import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import type { Rol, UsuarioSesion } from '../types/Usuario';
import { iniciarSesion, registrarUsuario } from '../services/usuarios';
import { validarLogin, validarRegistro } from '../utils/validaciones';
import type { Errores } from '../utils/validaciones';

interface PaginaLoginProps {
  onIngresar: (usuario: UsuarioSesion) => void;
}

export default function PaginaLogin({ onIngresar }: PaginaLoginProps) {
  const navigate = useNavigate();
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [erroresLogin, setErroresLogin] = useState<Errores>({});
  const [mensajeLogin, setMensajeLogin] = useState('');
  const [regNombre, setRegNombre] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRol, setRegRol] = useState<Rol>('cliente');
  const [erroresRegistro, setErroresRegistro] = useState<Errores>({});
  const [mensajeRegistro, setMensajeRegistro] = useState('');

  function entrar(usuario: UsuarioSesion) {
    onIngresar(usuario);
    navigate(usuario.rol === 'empleado' ? '/admin' : '/productos');
  }

  async function manejarLogin(e: FormEvent) {
    e.preventDefault();
    setMensajeLogin('');
    const errores = validarLogin(loginEmail, loginPassword);
    setErroresLogin(errores);
    if (Object.keys(errores).length > 0) return;

    try {
      const usuario = await iniciarSesion(loginEmail.trim(), loginPassword);
      if (!usuario) {
        setMensajeLogin('Correo o contraseña incorrectos');
        return;
      }
      entrar(usuario);
    } catch {
      setMensajeLogin('No se pudo conectar con el servidor');
    }
  }

  async function manejarRegistro(e: FormEvent) {
    e.preventDefault();
    setMensajeRegistro('');
    const errores = validarRegistro(regNombre, regEmail, regPassword);
    setErroresRegistro(errores);
    if (Object.keys(errores).length > 0) return;

    try {
      const usuario = await registrarUsuario({
        nombre: regNombre.trim(),
        email: regEmail.trim(),
        password: regPassword,
        rol: regRol,
      });
      entrar(usuario);
    } catch (error) {
      setMensajeRegistro(error instanceof Error ? error.message : 'No se pudo registrar');
    }
  }

  const clase = (errores: Errores, campo: string) => `form-control ${errores[campo] ? 'is-invalid' : ''}`;

  return (
    <div className="container py-5">
      <div className="row g-4 justify-content-center">
        {/* ===== Iniciar sesión ===== */}
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm h-100">
            <div className="card-body p-4">
              <h2 className="h4 mb-3">Iniciar sesión</h2>
              {mensajeLogin && <div className="alert alert-danger" role="alert">{mensajeLogin}</div>}

              <form onSubmit={manejarLogin} noValidate>
                <div className="mb-3">
                  <label htmlFor="login-email" className="form-label">Correo electrónico</label>
                  <input id="login-email" type="email" className={clase(erroresLogin, 'email')} placeholder="correo@ejemplo.com"
                    value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
                  <div className="invalid-feedback">{erroresLogin.email}</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="login-password" className="form-label">Contraseña</label>
                  <input id="login-password" type="password" className={clase(erroresLogin, 'password')} placeholder="******"
                    value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                  <div className="invalid-feedback">{erroresLogin.password}</div>
                </div>
                <button type="submit" className="btn btn-masco w-100">Ingresar</button>
              </form>

              <div className="alert alert-light border small mt-4 mb-0">
                <strong>Cuentas de prueba:</strong>
                <br />
                Empleado: <code>empleado@mascomarket.cl</code> / <code>admin</code>
                <br />
                Cliente: <code>cliente@mascomarket.cl</code> / <code>123</code>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card shadow-sm h-100">
            <div className="card-body p-4">
              <h2 className="h4 mb-3">Crear una cuenta</h2>
              {mensajeRegistro && <div className="alert alert-danger" role="alert">{mensajeRegistro}</div>}

              <form onSubmit={manejarRegistro} noValidate>
                <div className="mb-3">
                  <label htmlFor="reg-nombre" className="form-label">Nombre completo</label>
                  <input id="reg-nombre" className={clase(erroresRegistro, 'nombre')} placeholder="Juan Pérez"
                    value={regNombre} onChange={(e) => setRegNombre(e.target.value)} />
                  <div className="invalid-feedback">{erroresRegistro.nombre}</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="reg-email" className="form-label">Correo electrónico</label>
                  <input id="reg-email" type="email" className={clase(erroresRegistro, 'email')} placeholder="correo@ejemplo.com"
                    value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
                  <div className="invalid-feedback">{erroresRegistro.email}</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="reg-password" className="form-label">Contraseña</label>
                  <input id="reg-password" type="password" className={clase(erroresRegistro, 'password')} placeholder="Mínimo 6 caracteres"
                    value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
                  <div className="invalid-feedback">{erroresRegistro.password}</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="reg-rol" className="form-label">Tipo de usuario</label>
                  <select id="reg-rol" className="form-select" value={regRol} onChange={(e) => setRegRol(e.target.value as Rol)}>
                    <option value="cliente">Cliente</option>
                    <option value="empleado">Empleado / Trabajador</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-outline-market w-100">Registrarse</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}