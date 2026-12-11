// packages
import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

// components
import Layout from './Layout';

// test utils
import { renderWithProviders } from '../test/render';

const routes = (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<p>Routed page</p>} />
    </Route>
  </Routes>
);

const renderLayout = () => renderWithProviders(routes, { path: '/*' });

describe('Layout', () => {
  it('should render the title as a link to /', () => {
    renderLayout();

    expect(screen.getByRole('link', { name: 'Ticket Reservations' })).toHaveAttribute('href', '/');
  });

  it('should render the current route', () => {
    renderLayout();

    expect(screen.getByText('Routed page')).toBeInTheDocument();
  });
});
