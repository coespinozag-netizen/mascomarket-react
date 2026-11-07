import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import SoloEmpleados from './SoloEmpleados';

describe('SoloEmpleados (ruta protegida)', () => {
  it('bloquea el contenido si no hay sesión o el usuario es cliente', () => {
    render(
      <MemoryRouter>
        <SoloEmpleados usuario={{ id: 2, nombre: 'Cliente', email: 'c@c.cl', rol: 'cliente' }}>
          <p>Contenido secreto</p>
        </SoloEmpleados>
      </MemoryRouter>,
    );
    expect(screen.queryByText('Contenido secreto')).toBeNull();
    expect(screen.getByText(/solo para empleados/)).toBeTruthy();
  });

  it('muestra el contenido (children) si el usuario es empleado', () => {
    render(
      <MemoryRouter>
        <SoloEmpleados usuario={{ id: 1, nombre: 'Empleado', email: 'e@e.cl', rol: 'empleado' }}>
          <p>Contenido secreto</p>
        </SoloEmpleados>
      </MemoryRouter>,
    );
    expect(screen.getByText('Contenido secreto')).toBeTruthy();
  });
});
