import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import PaginaInicio from './PaginaInicio';
import { CATEGORIAS, PRODUCTOS } from '../test/datos';

describe('PaginaInicio', () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <PaginaInicio productos={PRODUCTOS} categorias={CATEGORIAS} onAgregar={jasmine.createSpy()} />
      </MemoryRouter>,
    );
  });

  it('crea una tarjeta por cada categoría de la API, con enlace al catálogo filtrado', () => {
    expect(screen.getByRole('link', { name: /Gatos/ }).getAttribute('href')).toBe('/productos?categoria=gatos');
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toContain('Accesorios');
  });

  it('destaca solo productos con stock (la correa agotada no aparece)', () => {
    expect(screen.getByText('Alimento Perro 15 kg')).toBeTruthy();
    expect(screen.queryByText('Correa Retráctil')).toBeNull();
  });

  it('usa HTML5 semántico: secciones con título y un video embebido con controles', () => {
    expect(document.querySelectorAll('section').length).toBe(4);
    const video = document.querySelector('video') as HTMLVideoElement;
    expect(video).toBeTruthy();
    expect(video.hasAttribute('controls')).toBeTrue();
    expect(video.querySelector('source')?.getAttribute('type')).toBe('video/mp4');
    expect(document.querySelector('figcaption')?.textContent).toContain('Video');
  });
});
