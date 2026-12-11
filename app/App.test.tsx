// packages
import { screen } from '@testing-library/react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

// components
import { App } from './App';

// http
import { apiClient } from './core/http/client';

// fixtures
import { eventFixture, reservationFixture } from './test/fixtures';

// test utils
import { renderWithProviders } from './test/render';

vi.mock('./core/http/client', () => ({ apiClient: { get: vi.fn() } }));

const renderAt = (route: string) => renderWithProviders(<App />, {
  path: '/*',
  route,
});

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should send / to the events list', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [eventFixture] });

    renderAt('/');

    expect(await screen.findByText(eventFixture.name)).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith('/events');
  });

  it('should send /events/:id to the event detail page', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: eventFixture });

    renderAt(`/events/${eventFixture.id}`);

    expect(await screen.findByText(eventFixture.description)).toBeInTheDocument();
  });

  it('should send /reservations/:id to the reservation page', () => {
    renderAt(`/reservations/${reservationFixture.id}`);

    expect(screen.getByText('Reservation not found.')).toBeInTheDocument();
  });

  it('should send unknown paths to the not found page', () => {
    renderAt('/nope');

    expect(screen.getByText('Error 404 Page Not Found')).toBeInTheDocument();
  });
});
