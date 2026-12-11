// packages
import { Box } from '@mui/material';

// components
import EventCard from './EventCard';

// contracts
import type { Event } from '../../core/http/types';

const EventList = ({ events }: { events: Event[] }) => (
  <Box
    sx={{
      display: 'grid',
      gap: 3,
      gridTemplateColumns: {
        md: 'repeat(4, 1fr)',
        sm: 'repeat(2, 1fr)',
        xs: '1fr',
      },
    }}
  >
    {events.map((event) => (
      // event.id is valid as a key due is an uuid string, hence, no changes or mutations will happen to it, safe!
      <EventCard key={event.id} {...event} />
    ))}
  </Box>
);

export default EventList;
