// packages
import { useEffect, useState } from 'react';
import moment from 'moment';
import {
  Alert,
  Box,
  Button,
  Chip,
  Stack,
  Typography,
} from '@mui/material';
import { Link, useParams } from 'react-router';

// components
import Center from '../../components/Center';
import SummaryCard from './SummaryCard';

// contracts
import type { ApiError } from '../../core/http/client';
import { RESERVATION_STATUS, type ReservationStatus } from '../../core/http/types';

// hooks
import { useEvents } from '../../hooks/useEvents';
import { useOrders } from '../../hooks/useOrders';
import { useReservations } from '../../hooks/useReservations';

// utils
import { formatDateTime } from '../../utils/formatDate';
import { formatPrice } from '../../utils/formatPrice';

const STATUS_COLOR: Record<ReservationStatus, 'default' | 'success' | 'warning'> = {
  CANCELLED: 'default',
  CONFIRMED: 'success',
  HELD: 'warning',
};

const ReservationPage = () => {
  const { id = '' } = useParams();
  const { event } = useEvents();
  const { confirm, order } = useOrders();
  const { cancel, reservation } = useReservations();
  const [actionError, setActionError] = useState<string | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!reservation || reservation.status !== RESERVATION_STATUS.HELD) {
      return;
    }

    const timer = setTimeout(() => setIsExpired(true), Math.max(moment(reservation.expiresAt).diff(moment()), 0));

    return () => clearTimeout(timer);
  }, [reservation]);

  const handleOnConfirm = async () => {
    try {
      setActionError(null);
      await confirm(id);
    } catch (error) {
      const { message, status } = error as ApiError;

      if (status === 410) {
        setIsExpired(true);
      }

      setActionError(message);
    }
  };

  const handleOnCancel = async () => {
    try {
      setActionError(null);
      await cancel(id);
    } catch (error) {
      setActionError((error as ApiError).message);
    }
  };

  if (!reservation || reservation.id !== id) {
    return (
      <Center>
        <Typography variant="h4">Reservation not found.</Typography>
        <Typography sx={{ color: 'text.secondary', mb: 2 }}>
          Reservations can only be viewed right after they are made.
        </Typography>
        <Button component={Link} to="/" variant="contained" disableElevation>
          Back to events
        </Button>
      </Center>
    );
  }

  const eventLink = `/events/${reservation.eventId}`;
  const eventName = event?.id === reservation.eventId ? event.name : 'Event';

  if (order?.reservationId === id) {
    return (
      <Box sx={{ maxWidth: 640, mx: 'auto' }}>
        <SummaryCard
          title={(
            <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
              Order confirmed
            </Typography>
          )}
          rows={[
            {
              label: 'Order ID',
              monospace: true,
              value: order.id,
            },
            { label: 'Status', value: <Chip color="success" label={order.status} size="small" /> },
            { label: 'Event', value: order.event.name },
            { label: 'Date', value: formatDateTime(order.event.date) },
            { label: 'Location', value: order.event.location },
            { label: 'Tier', value: order.tier.name },
            {
              label: 'Quantity',
              monospace: true,
              value: order.quantity,
            },
            {
              label: 'Unit price',
              monospace: true,
              value: formatPrice(order.unitPrice),
            },
            {
              label: 'Total',
              monospace: true,
              value: formatPrice(order.totalPrice),
            },
            { label: 'Name', value: order.customerName },
            { label: 'Email', value: order.customerEmail },
          ]}
        >
          <Button component={Link} to="/" variant="contained" disableElevation sx={{ mt: 4 }}>
            Back to events
          </Button>
        </SummaryCard>
      </Box>
    );
  }

  const isHeld = reservation.status === RESERVATION_STATUS.HELD;

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto' }}>
      <SummaryCard
        title={(
          <>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
              {eventName}
            </Typography>
            <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 600 }}>
              Held until {formatDateTime(reservation.expiresAt)}
            </Typography>
          </>
        )}
        rows={[
          {
            label: 'Reservation ID',
            monospace: true,
            value: reservation.id,
          },
          { label: 'Status', value: <Chip color={STATUS_COLOR[reservation.status]} label={reservation.status} size="small" /> },
          { label: 'Tier', value: reservation.tier.name },
          {
            label: 'Quantity',
            monospace: true,
            value: reservation.quantity,
          },
          {
            label: 'Unit price',
            monospace: true,
            value: formatPrice(reservation.tier.price),
          },
          {
            label: 'Total',
            monospace: true,
            value: formatPrice(reservation.tier.price * reservation.quantity),
          },
          { label: 'Name', value: reservation.customer.name },
          { label: 'Email', value: reservation.customer.email },
        ]}
      >
        {isHeld && isExpired && (
          <Alert severity="warning" sx={{ mt: 3 }}>
            This hold has expired and the tickets were released.
            {' '}
            <Link to={eventLink}>Back to the event</Link>
          </Alert>
        )}
        {reservation.status === RESERVATION_STATUS.CANCELLED && (
          <Alert severity="info" sx={{ mt: 3 }}>
            This reservation was cancelled.
            {' '}
            <Link to={eventLink}>Back to the event</Link>
          </Alert>
        )}
        {actionError && !isExpired && (
          <Alert severity="error" sx={{ mt: 3 }}>
            {actionError}
          </Alert>
        )}
        {isHeld && !isExpired && (
          <Stack
            direction={{ sm: 'row', xs: 'column-reverse' }}
            spacing={2}
            sx={{ justifyContent: 'flex-end', mt: 4 }}
          >
            <Button color="secondary" onClick={handleOnCancel} variant="outlined">
              Cancel
            </Button>
            <Button onClick={handleOnConfirm} variant="contained" disableElevation>
              Confirm order
            </Button>
          </Stack>
        )}
      </SummaryCard>
    </Box>
  );
}

export default ReservationPage;
