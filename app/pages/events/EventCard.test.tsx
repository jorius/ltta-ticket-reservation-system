// packages
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// components
import EventCard from './EventCard';

// utils
import { formatDateTime } from '../../utils/formatDate';

// fixtures
import { eventFixture } from '../../test/fixtures';

// test utils
import { renderWithProviders } from '../../test/render';

const soldOut = {
  ...eventFixture,
  tiers: eventFixture.tiers.map((tier) => ({ ...tier, available: 0 })),
};

describe('EventCard', () => {
  it('should show the name, location, date and how many tickets are left', () => {
    renderWithProviders(<EventCard {...eventFixture} />);

    expect(screen.getByText(eventFixture.name)).toBeInTheDocument();
    expect(screen.getByText(eventFixture.location)).toBeInTheDocument();
    expect(screen.getByText(formatDateTime(eventFixture.date))).toBeInTheDocument();
    expect(screen.getByText(/tickets left!/)).toHaveTextContent('Only 50 tickets left!');
  });

  it('should link to /events/:id in the small version', () => {
    renderWithProviders(<EventCard {...eventFixture} />);

    expect(screen.getByRole('link')).toHaveAttribute('href', `/events/${eventFixture.id}`);
    expect(screen.queryByText(eventFixture.description)).not.toBeInTheDocument();
  });

  it('should show the description and tiers in the detailed version', () => {
    renderWithProviders(<EventCard {...eventFixture} detailed />);

    expect(screen.getByText(eventFixture.description)).toBeInTheDocument();
    expect(screen.getByText('VIP')).toBeInTheDocument();
    expect(screen.getByText('General Admission')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('should say "Sold out" when nothing is left', () => {
    renderWithProviders(<EventCard {...soldOut} />);

    expect(screen.getByText('Sold out')).toBeInTheDocument();
  });
});
