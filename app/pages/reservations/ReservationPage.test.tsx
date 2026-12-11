// packages
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

// pages
import ReservationPage from './ReservationPage';

// http
import { apiClient } from '../../core/http/client';

// contracts
import { RESERVATION_STATUS } from '../../core/http/types';

// utils
import { formatDateTime } from '../../utils/formatDate';

// fixtures
import { orderFixture, reservationFixture } from '../../test/fixtures';

// test utils
import { renderWithProviders } from '../../test/render';

vi.mock('../../core/http/client', () => ({
  apiClient: {
    delete: vi.fn(),
    post: vi.fn(),
  },
}));

const reservation = {
  ...reservationFixture,
  expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
};

const renderPage = (current = reservation) => renderWithProviders(<ReservationPage />, {
  path: '/reservations/:id',
  route: `/reservations/${reservationFixture.id}`,
  preloadedState: {
    reservations: {
      current,
      error: null,
      status: 'succeeded',
    },
  },
});

describe('ReservationPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show the hold details and when it expires (spec #4)', () => {
    renderPage();

    expect(screen.getByText(`Held until ${formatDateTime(reservation.expiresAt)}`)).toBeInTheDocument();
    expect(screen.getByText(RESERVATION_STATUS.HELD)).toBeInTheDocument();
    expect(screen.getByText(reservation.tier.name)).toBeInTheDocument();
    expect(screen.getByText(String(reservation.quantity))).toBeInTheDocument();
    expect(screen.getByText('$300.00')).toBeInTheDocument();
    expect(screen.getByText(reservation.customer.email)).toBeInTheDocument();
  });

  it('should fire confirmReservation on confirm and show the order (spec #5)', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: orderFixture });
    const { store } = renderPage();

    await userEvent.click(screen.getByRole('button', { name: 'Confirm order' }));

    expect(await screen.findByText('Order confirmed')).toBeInTheDocument();
    expect(apiClient.post).toHaveBeenCalledWith(`/reservations/${reservationFixture.id}/confirm`);
    expect(store.getState().orders.current).toEqual(orderFixture);
    expect(store.getState().reservations.current?.status).toBe(RESERVATION_STATUS.CONFIRMED);
  });

  it('should fire cancelReservation on cancel and show the cancelled state', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({ data: null });
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(await screen.findByText('This reservation was cancelled.')).toBeInTheDocument();
    expect(apiClient.delete).toHaveBeenCalledWith(`/reservations/${reservationFixture.id}`);
    expect(screen.queryByRole('button', { name: 'Confirm order' })).not.toBeInTheDocument();
  });

  it('should show the expired message and a way back to the event on a 410', async () => {
    vi.mocked(apiClient.post).mockRejectedValue({ message: 'Reservation expired', status: 410 });
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: 'Confirm order' }));

    expect(await screen.findByText(/This hold has expired/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the event' })).toHaveAttribute('href', `/events/${reservation.eventId}`);
  });

  it('should show the expired message once expiresAt is in the past', async () => {
    renderPage(reservationFixture);

    expect(await screen.findByText(/This hold has expired/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm order' })).not.toBeInTheDocument();
  });

  it('should show the API error when an action fails (spec #6)', async () => {
    vi.mocked(apiClient.post).mockRejectedValue({ message: 'Reservation is already CONFIRMED', status: 409 });
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: 'Confirm order' }));

    expect(await screen.findByText('Reservation is already CONFIRMED')).toBeInTheDocument();
  });

  it('should show not found when the reservation is not in the store', () => {
    renderWithProviders(<ReservationPage />, {
      path: '/reservations/:id',
      route: `/reservations/${reservationFixture.id}`,
    });

    expect(screen.getByText('Reservation not found.')).toBeInTheDocument();
  });
});
