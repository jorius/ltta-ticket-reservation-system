// packages
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

// components
import EventList from './EventList';

// fixtures
import { eventFixture } from '../../test/fixtures';

// test utils
import { renderWithProviders } from '../../test/render';

const secondEvent = {
  ...eventFixture,
  id: '7a2d3b5f-9c4e-4d6f-8a81-2b3c4d5e6f70',
  name: 'Jazz Night',
};

describe('EventList', () => {
  it('should render one card per event (spec #1)', () => {
    renderWithProviders(<EventList events={[eventFixture, secondEvent]} />);

    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.getByText(eventFixture.name)).toBeInTheDocument();
    expect(screen.getByText(secondEvent.name)).toBeInTheDocument();
  });
});
