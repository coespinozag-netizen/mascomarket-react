import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import type { UsuarioSesion } from '../types/Usuario';
import { iniciarSesion, registrarUsuario } from '../services/auth';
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
  const [enviandoLogin, setEnviandoLogin] = useState(false);

  const [regNombre, setRegNombre] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmacion, setRegConfirmacion] = useState('');
  const [erroresRegistro, setErroresRegistro] = useState<Errores>({});
  const [mensajeRegistro, setMensajeRegistro] = useState('');
  const [enviandoRegistro, setEnviandoRegistro] = useState(false);

  function entrar(usuario: UsuarioSesion) {
    onIngresar(usuario);
    navigate(usuario.rol === 'EMPLEADO' ? '/admin' : '/productos');
  }

  async function manejarLogin(e: FormEvent) {
    e.preventDefault();
    setMensajeLogin('');
    const errores = validarLogin(loginEmail, loginPassword);
    setErroresLogin(errores);
    if (Object.keys(errores).length > 0) return;

    try {
      setEnviandoLogin(true);

      entrar(await iniciarSesion(loginEmail.trim(), loginPassword));
    } catch (error) {
      setMensajeLogin(error instanceof Error ? error.message : 'No se pudo iniciar sesión');
    } finally {
      setEnviandoLogin(false);
    }
  }

  async function manejarRegistro(e: FormEvent) {
    e.preventDefault();
    setMensajeRegistro('');
    const errores = validarRegistro(regNombre, regEmail, regPassword, regConfirmacion);
    setErroresRegistro(errores);
    if (Object.keys(errores).length > 0) return;

    try {
      setEnviandoRegistro(true);
      entrar(await registrarUsuario(regNombre.trim(), regEmail.trim(), regPassword));
    } catch (error) {
      setMensajeRegistro(error instanceof Error ? error.message : 'No se pudo registrar');
    } finally {
      setEnviandoRegistro(false);
    }
  }

  const clase = (errores: Errores, campo: string) => `form-control ${errores[campo] ? 'is-invalid' : ''}`;

  return (
    <div className="container py-5">

      <div className="row g-4 justify-content-center">

        <section className="col-12 col-lg-5" aria-labelledby="titulo-login">
          <div className="card shadow-sm h-100">
            <div className="card-body p-4">
              <h1 id="titulo-login" className="h4 mb-3">Iniciar sesión</h1>
              {mensajeLogin && <div className="alert alert-danger" role="alert">{mensajeLogin}</div>}

              <form onSubmit={manejarLogin} noValidate autoComplete="on">
                <div className="mb-3">
                  <label htmlFor="login-email" className="form-label">Correo electrónico</label>
                  <input id="login-email" name="email" type="email" autoComplete="username" required
                    className={clase(erroresLogin, 'email')} placeholder="correo@ejemplo.com"
                    value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
                  <div className="invalid-feedback">{erroresLogin.email}</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="login-password" className="form-label">Contraseña</label>
                  <input id="login-password" name="password" type="password" autoComplete="current-password" required
                    className={clase(erroresLogin, 'password')} placeholder="********"
                    value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} />
                  <div className="invalid-feedback">{erroresLogin.password}</div>
                </div>
                <button type="submit" className="btn btn-masco w-100" disabled={enviandoLogin}>
                  {enviandoLogin ? 'Ingresando...' : 'Ingresar'}
                </button>
              </form>
            </div>
          </div>
        </section>

        <section className="col-12 col-lg-5" aria-labelledby="titulo-registro">
          <div className="card shadow-sm h-100">
            <div className="card-body p-4">
              <h2 id="titulo-registro" className="h4 mb-3">Crear una cuenta</h2>
              {mensajeRegistro && <div className="alert alert-danger" role="alert">{mensajeRegistro}</div>}

              <form onSubmit={manejarRegistro} noValidate autoComplete="on">
                <div className="mb-3">
                  <label htmlFor="reg-nombre" className="form-label">Nombre completo</label>
                  <input id="reg-nombre" name="name" autoComplete="name" required minLength={3}
                    className={clase(erroresRegistro, 'nombre')} placeholder="Juan Pérez"
                    value={regNombre} onChange={(e) => setRegNombre(e.target.value)} />
                  <div className="invalid-feedback">{erroresRegistro.nombre}</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="reg-email" className="form-label">Correo electrónico</label>
                  <input id="reg-email" name="email" type="email" autoComplete="email" required
                    className={clase(erroresRegistro, 'email')} placeholder="correo@ejemplo.com"
                    value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
                  <div className="invalid-feedback">{erroresRegistro.email}</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="reg-password" className="form-label">Contraseña</label>
                  <input id="reg-password" name="new-password" type="password" autoComplete="new-password" required minLength={8}
                    className={clase(erroresRegistro, 'password')} aria-describedby="ayuda-password"
                    value={regPassword} onChange={(e) => setRegPassword(e.target.value)} />
                  <div id="ayuda-password" className="form-text">Mínimo 8 caracteres, con letras y números.</div>
                  <div className="invalid-feedback">{erroresRegistro.password}</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="reg-confirmacion" className="form-label">Repite la contraseña</label>
                  <input id="reg-confirmacion" name="confirm-password" type="password" autoComplete="new-password" required
                    className={clase(erroresRegistro, 'confirmacion')}
                    value={regConfirmacion} onChange={(e) => setRegConfirmacion(e.target.value)} />
                  <div className="invalid-feedback">{erroresRegistro.confirmacion}</div>
                </div>
                <button type="submit" className="btn btn-outline-market w-100" disabled={enviandoRegistro}>
                  {enviandoRegistro ? 'Creando cuenta...' : 'Registrarse'}
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
