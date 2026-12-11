// packages
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// components
import AvailabilityChip from './AvailabilityChip';

describe('AvailabilityChip', () => {
  it('should say "Only N left!" when there are tickets', () => {
    render(<AvailabilityChip available={7} />);

    expect(screen.getByText('Only 7 left!')).toBeInTheDocument();
  });

  it('should say "Sold out" when there are none', () => {
    render(<AvailabilityChip available={0} />);

    expect(screen.getByText('Sold out')).toBeInTheDocument();
  });
});
