// packages
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// components
import Loading from './Loading';

// test utils
import { renderWithProviders } from '../test/render';

describe('Loading', () => {
  it('should show the spinner while something is loading', () => {
    renderWithProviders(<Loading />, { preloadedState: { common: { status: 'loading' } } });

    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('should hide the spinner otherwise', () => {
    renderWithProviders(<Loading />, { preloadedState: { common: { status: 'succeeded' } } });

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });
});
