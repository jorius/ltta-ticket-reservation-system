// packages
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

// components
import TierList from './TierList';

// fixtures
import { eventFixture } from '../test/fixtures';

// test utils
import { renderWithProviders } from '../test/render';

const [vip, generalAdmission] = eventFixture.tiers;

describe('TierList', () => {
  it('should list every tier with its name, price and tickets left (spec #2)', () => {
    renderWithProviders(<TierList tiers={eventFixture.tiers} />);

    expect(screen.getByText(vip.name)).toBeInTheDocument();
    expect(screen.getByText('$150.00')).toBeInTheDocument();
    expect(screen.getByText('Only 50 left!')).toBeInTheDocument();
    expect(screen.getByText(generalAdmission.name)).toBeInTheDocument();
    expect(screen.getByText('$45.00')).toBeInTheDocument();
    expect(screen.getByText('Sold out')).toBeInTheDocument();
  });

  it('should disable Reserve on a sold-out tier', () => {
    renderWithProviders(<TierList tiers={eventFixture.tiers} />);

    const [vipButton, generalAdmissionButton] = screen.getAllByRole('button', { name: 'Reserve' });

    expect(vipButton).toBeEnabled();
    expect(generalAdmissionButton).toBeDisabled();
  });

  it('should open the reservation dialog for the picked tier', async () => {
    const user = userEvent.setup();
    renderWithProviders(<TierList tiers={eventFixture.tiers} />);

    await user.click(screen.getAllByRole('button', { name: 'Reserve' })[0]);

    expect(screen.getByRole('dialog')).toHaveTextContent(`Reserve ${vip.name}`);
  });

  it('should call onReserve with the tier and the form values, then close the dialog', async () => {
    const onReserve = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<TierList onReserve={onReserve} tiers={eventFixture.tiers} />);

    await user.click(screen.getAllByRole('button', { name: 'Reserve' })[0]);
    await user.type(screen.getByLabelText('Full name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.click(screen.getByRole('button', { name: 'Reserve' }));

    expect(onReserve).toHaveBeenCalledWith(vip, {
      email: 'jane@example.com',
      name: 'Jane Doe',
      quantity: 1,
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
