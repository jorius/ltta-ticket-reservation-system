// packages
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Snackbar,
  Typography,
} from '@mui/material';
import { useNavigate, useParams } from 'react-router';

// components
import Center from '../../components/Center';
import EventCard from './EventCard';

// contracts
import type { ApiError } from '../../core/http/client';
import type { Tier } from '../../core/http/types';
import type { ReservationFormValues } from '../../core/schemas/reservationForm';

// hooks
import { useEvents } from '../../hooks/useEvents';
import { useReservations } from '../../hooks/useReservations';

const EventDetailPage = () => {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { reserve } = useReservations();
  const [reserveError, setReserveError] = useState<string | null>(null);
  const {
    error,
    event,
    loadEvent,
    status,
  } = useEvents();

  useEffect(() => {
    loadEvent(id);
  }, [id, loadEvent]);

  const handleOnReserve = async (tier: Tier, values: ReservationFormValues) => {
    try {
      const reservation = await reserve({
        eventId: id,
        quantity: values.quantity,
        tierId: tier.id,
        customer: {
          email: values.email,
          name: values.name,
        },
      });

      navigate(`/reservations/${reservation.id}`);
    } catch (error) {
      const { message, status } = error as ApiError;

      if (status === 409) {
        loadEvent(id);
      }

      setReserveError(message);
    }
  };

  const handleOnCloseError = () => setReserveError(null);

  if (status === 'failed') {
    return (
      <Center>
        <Typography variant="h4">{error?.message}</Typography>
        <Typography sx={{ color: 'error.main' }}>
          If this error persists please contact an administrator.
        </Typography>
      </Center>
    );
  }

  // the store may still hold the previously opened event; the global spinner covers this gap
  if (!event || event.id !== id) {
    return null;
  }

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto' }}>
      <EventCard {...event} detailed onReserve={handleOnReserve} />
      <Snackbar
        autoHideDuration={6000}
        onClose={handleOnCloseError}
        open={reserveError !== null}
      >
        <Alert onClose={handleOnCloseError} severity="error" variant="filled">
          {reserveError}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default EventDetailPage;
