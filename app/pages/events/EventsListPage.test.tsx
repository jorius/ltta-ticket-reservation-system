// packages
import { screen } from '@testing-library/react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

// pages
import EventsListPage from './EventsListPage';

// http
import { apiClient } from '../../core/http/client';

// fixtures
import { eventFixture } from '../../test/fixtures';

// test utils
import { renderWithProviders } from '../../test/render';

vi.mock('../../core/http/client', () => ({ apiClient: { get: vi.fn() } }));

describe('EventsListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch the events right away', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [eventFixture] });

    renderWithProviders(<EventsListPage />);

    expect(apiClient.get).toHaveBeenCalledWith('/events');
    expect(await screen.findByText(eventFixture.name)).toBeInTheDocument();
  });

  it('should render event cards straight from the store (spec #1)', () => {
    vi.mocked(apiClient.get).mockReturnValue(new Promise(() => undefined));

    renderWithProviders(<EventsListPage />, {
      preloadedState: {
        events: {
          error: null,
          items: [eventFixture],
          selected: null,
          status: 'succeeded',
        },
      },
    });

    expect(screen.getByText(eventFixture.name)).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', `/events/${eventFixture.id}`);
  });

  it('should show the empty state when there are no events', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

    renderWithProviders(<EventsListPage />);

    expect(await screen.findByText('No events found')).toBeInTheDocument();
  });

  it('should show the error when loading fails (spec #6)', async () => {
    vi.mocked(apiClient.get).mockRejectedValue({ message: 'Network Error', status: 0 });

    renderWithProviders(<EventsListPage />);

    expect(await screen.findByText('Network Error')).toBeInTheDocument();
  });
});
