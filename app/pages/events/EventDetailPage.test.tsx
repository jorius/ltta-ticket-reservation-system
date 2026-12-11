// packages
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

// pages
import EventDetailPage from './EventDetailPage';

// http
import { apiClient } from '../../core/http/client';

// fixtures
import { eventFixture, reservationFixture } from '../../test/fixtures';

// test utils
import { renderWithProviders } from '../../test/render';

vi.mock('../../core/http/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const routes = (
  <Routes>
    <Route path="/events/:id" element={<EventDetailPage />} />
    <Route path="/reservations/:id" element={<p>Reservation page</p>} />
  </Routes>
);

const renderPage = () => renderWithProviders(routes, {
  path: '/*',
  route: `/events/${eventFixture.id}`,
});

const reserveVip = async () => {
  const user = userEvent.setup();
  await user.click((await screen.findAllByRole('button', { name: 'Reserve' }))[0]);
  await user.type(screen.getByLabelText('Full name'), 'Jane Doe');
  await user.type(screen.getByLabelText('Email'), 'jane@example.com');
  await user.click(screen.getByRole('button', { name: 'Reserve' }));
};

describe('EventDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiClient.get).mockResolvedValue({ data: eventFixture });
  });

  it('should fetch the event using the id from the url', async () => {
    renderPage();

    expect(apiClient.get).toHaveBeenCalledWith(`/events/${eventFixture.id}`);
    expect(await screen.findByText(eventFixture.name)).toBeInTheDocument();
  });

  it('should show every tier with its availability (spec #2)', async () => {
    renderPage();

    expect(await screen.findByText(eventFixture.description)).toBeInTheDocument();
    expect(screen.getByText('VIP')).toBeInTheDocument();
    expect(screen.getByText('$150.00')).toBeInTheDocument();
    expect(screen.getByText('Only 50 left!')).toBeInTheDocument();
    expect(screen.getByText('Sold out')).toBeInTheDocument();
  });

  it('should jump to the reservation page after reserving', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: reservationFixture });
    renderPage();

    await reserveVip();

    expect(await screen.findByText('Reservation page')).toBeInTheDocument();
    expect(apiClient.post).toHaveBeenCalledWith('/reservations', {
      eventId: eventFixture.id,
      quantity: 1,
      tierId: eventFixture.tiers[0].id,
      customer: {
        email: 'jane@example.com',
        name: 'Jane Doe',
      },
    });
  });

  it('should show the message and refresh availability on a 409 (spec #6)', async () => {
    vi.mocked(apiClient.post).mockRejectedValue({ message: 'Not enough tickets available', status: 409 });
    renderPage();

    await reserveVip();

    expect(await screen.findByText('Not enough tickets available')).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledTimes(2);
  });

  it('should show the error when the event fails to load (spec #6)', async () => {
    vi.mocked(apiClient.get).mockRejectedValue({ message: 'Event not found', status: 404 });
    renderPage();

    expect(await screen.findByText('Event not found')).toBeInTheDocument();
  });
});
