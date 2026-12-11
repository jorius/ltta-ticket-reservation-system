// packages
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// components
import SummaryCard from './SummaryCard';

const rows = [
  { label: 'Tier', value: 'VIP' },
  {
    label: 'Quantity',
    monospace: true,
    value: 2,
  },
];

describe('SummaryCard', () => {
  it('should render the title and every label/value row', () => {
    render(<SummaryCard rows={rows} title="Order confirmed" />);

    expect(screen.getByText('Order confirmed')).toBeInTheDocument();
    expect(screen.getByText('Tier')).toBeInTheDocument();
    expect(screen.getByText('VIP')).toBeInTheDocument();
    expect(screen.getByText('Quantity')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('should render whatever it wraps', () => {
    render(<SummaryCard rows={rows} title="Order confirmed"><button>Back</button></SummaryCard>);

    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
  });
});
