// packages
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

// components
import ReservationForm from './ReservationForm';

// fixtures
import { eventFixture } from '../../test/fixtures';

const [tier] = eventFixture.tiers;

const setup = () => {
  const onSubmit = vi.fn();
  render(<ReservationForm onCancel={vi.fn()} onSubmit={onSubmit} tier={tier} />);
  return {
    onSubmit,
    user: userEvent.setup(),
  };
};

describe('ReservationForm', () => {
  it('should ask for quantity, name and email (spec #3)', async () => {
    const { onSubmit, user } = setup();

    await user.clear(screen.getByLabelText('Quantity'));
    await user.click(screen.getByRole('button', { name: 'Reserve' }));

    expect(screen.getByText('Reserve at least 1 ticket')).toBeInTheDocument();
    expect(screen.getByText('Enter your full name (at least 3 characters)')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should complain about a broken email (spec #3)', async () => {
    const { onSubmit, user } = setup();

    await user.type(screen.getByLabelText('Full name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Email'), 'jane@');
    await user.click(screen.getByRole('button', { name: 'Reserve' }));

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should complain when asking for more tickets than are left', async () => {
    const { onSubmit, user } = setup();

    await user.clear(screen.getByLabelText('Quantity'));
    await user.type(screen.getByLabelText('Quantity'), '51');
    await user.click(screen.getByRole('button', { name: 'Reserve' }));

    expect(screen.getByText('Only 50 left')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('should call onSubmit with the parsed values when everything checks out', async () => {
    const { onSubmit, user } = setup();

    await user.clear(screen.getByLabelText('Quantity'));
    await user.type(screen.getByLabelText('Quantity'), '2');
    await user.type(screen.getByLabelText('Full name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Email'), 'jane@example.com');
    await user.click(screen.getByRole('button', { name: 'Reserve' }));

    expect(onSubmit).toHaveBeenCalledWith({
      email: 'jane@example.com',
      name: 'Jane Doe',
      quantity: 2,
    });
  });
});
