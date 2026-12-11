// packages
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// components
import Center from './Center';

describe('Center', () => {
  it('should render whatever it wraps', () => {
    render(<Center><p>Centered</p></Center>);

    expect(screen.getByText('Centered')).toBeInTheDocument();
  });
});
