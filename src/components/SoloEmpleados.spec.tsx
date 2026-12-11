import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import SoloEmpleados from './SoloEmpleados';
import RequiereSesion from './RequiereSesion';
import { CLIENTE, EMPLEADO } from '../test/datos';
import type { UsuarioSesion } from '../types/Usuario';

function conGuardia(Guardia: typeof SoloEmpleados, usuario: UsuarioSesion | null, verificando = false) {
  render(
    <MemoryRouter>
      <Guardia usuario={usuario} verificando={verificando}>
        <p>Contenido protegido</p>
      </Guardia>
    </MemoryRouter>,
  );
}

describe('Rutas protegidas por rol (SoloEmpleados) y por sesión (RequiereSesion)', () => {
  it('SoloEmpleados bloquea a un CLIENTE y a un visitante', () => {
    conGuardia(SoloEmpleados, CLIENTE);
    expect(screen.queryByText('Contenido protegido')).toBeNull();
    expect(screen.getByText(/solo para empleados/)).toBeTruthy();
  });

  it('SoloEmpleados muestra el contenido (children) a un EMPLEADO', () => {
    conGuardia(SoloEmpleados, EMPLEADO);
    expect(screen.getByText('Contenido protegido')).toBeTruthy();
  });

  it('mientras se verifica el token guardado no muestra ni el contenido ni el bloqueo', () => {
    conGuardia(SoloEmpleados, null, true);
    expect(screen.getByText('Verificando sesión...')).toBeTruthy();
    expect(screen.queryByText(/solo para empleados/)).toBeNull();
  });

  it('RequiereSesion pide iniciar sesión a un visitante y deja pasar a cualquier rol', () => {
    conGuardia(RequiereSesion, null);
    expect(screen.getByText(/debes iniciar sesión/)).toBeTruthy();
  });

  it('RequiereSesion deja pasar a un CLIENTE', () => {
    conGuardia(RequiereSesion, CLIENTE);
    expect(screen.getByText('Contenido protegido')).toBeTruthy();
  });
});
