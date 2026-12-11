// packages
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Typography,
} from '@mui/material';
import { Link } from 'react-router';

// components
import TierList from '../../components/TierList';
import type { ReservationFormValues } from '../../core/schemas/reservationForm';

// contracts
import type { Event, Tier } from '../../core/http/types';

// constants
import { MONOSPACE_FONT } from '../../core/constants/fonts';

// utils
import { formatDateTime } from '../../utils/formatDate';

const TicketsLeft = ({
  totalAvailable,
}: {
  totalAvailable: number;
}) => (
  <Typography
    variant="body2"
    sx={{
      color: totalAvailable === 0 ? 'error.main' : 'text.primary',
      mt: '15px',
    }}
  >
    {totalAvailable === 0 ? 'Sold out' : (
      <>
        Only
        {' '}
        <Box
          component="b"
          sx={{ color: 'primary.main', fontFamily: MONOSPACE_FONT }}
        >
          {totalAvailable}
        </Box>
        {' '}
        ticket{totalAvailable === 1 ? '' : 's'} left!
      </>
    )}
  </Typography>
)

const EventCard = ({
  date,
  description,
  detailed = false,
  id,
  location,
  name,
  onReserve,
  tiers,
}: Event & {
  detailed?: boolean;
  onReserve?: (tier: Tier, values: ReservationFormValues) => void;
}) => {
  const totalAvailable = tiers.reduce((total, tier) => total + (tier.available ?? 0), 0);

  const content = (
    <CardContent
      sx={{
        p: detailed ? {
          md: 5,
          xs: 3,
        } : undefined,
      }}
    >
      <Typography variant={detailed ? 'h3' : 'h6'} component={detailed ? 'h1' : 'h2'} sx={{ fontWeight: 600 }}>
        {name}
      </Typography>
      <Typography variant={detailed ? 'subtitle1' : 'body2'} sx={{ color: 'text.secondary' }}>
        <b>{location}</b>
      </Typography>
      <Typography
        variant={detailed ? 'subtitle1' : 'body2'}
        sx={{
          color: 'primary.main',
          fontWeight: 600,
        }}
      >
        {formatDateTime(date)}
      </Typography>
      <TicketsLeft totalAvailable={totalAvailable} />
      {detailed && (
        <>
          <Typography sx={{ maxWidth: 720, mt: 3 }}>
            {description}
          </Typography>
          <Typography variant="h5" component="h2" sx={{
            fontWeight: 600,
            mb: 2.5,
            mt: 5,
          }}>
            Tickets
          </Typography>
          <TierList onReserve={onReserve} tiers={tiers} />
        </>
      )}
    </CardContent>
  );

  return (
    <Card
      variant="outlined"
      sx={{
        border: 2,
        borderColor: 'secondary.main',
        boxShadow: (theme) => `6px 6px 0 ${theme.palette.secondary.main}`,
        height: '100%',
        transition: 'box-shadow 120ms, transform 120ms',
        '&:hover': detailed ? undefined : {
          boxShadow: (theme) => `9px 9px 0 ${theme.palette.secondary.main}`,
          transform: 'translate(-3px, -3px)',
        },
      }}
    >
      {detailed ? content : (
        <CardActionArea component={Link} to={`/events/${id}`} sx={{ height: '100%' }}>
          {content}
        </CardActionArea>
      )}
    </Card>
  );
};

export default EventCard;
