// packages
import { useEffect } from 'react';
import { Typography } from '@mui/material';

// components
import EventList from './EventList';
import Center from '../../components/Center';

// hooks
import { useEvents } from '../../hooks/useEvents';

const EventsListPage = () => {
  const {
    error,
    events,
    loadEvents,
    status,
  } = useEvents();

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  if (status === 'failed') {
    return (
      <Center flexDirection="column">
        <Typography variant="h4">{error?.message}</Typography>
        <Typography sx={{ color: 'error.main' }}>
          If this error persists please contact an administrator.
        </Typography>
      </Center>
    )
  }

  if (events.length === 0 && status === 'succeeded') {
    return (
      <Center flexDirection="column">
        <Typography variant="h2">No events found</Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Sorry, there are no events available, try again later.
        </Typography>
      </Center>
    );
  }

  return (
    <Center>
      <EventList events={events} />
    </Center>
  );
}

export default EventsListPage;
