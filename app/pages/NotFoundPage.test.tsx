// packages
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// pages
import NotFoundPage from './NotFoundPage';

// test utils
import { renderWithProviders } from '../test/render';

describe('NotFoundPage', () => {
  it('should render the not found message', () => {
    renderWithProviders(<NotFoundPage />);

    expect(screen.getByText('Error 404 Page Not Found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to events' })).toHaveAttribute('href', '/');
  });
});
