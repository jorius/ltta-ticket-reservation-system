// packages
import { Chip } from '@mui/material';

// constants
import { MONOSPACE_FONT } from '../core/constants/fonts';

const AvailabilityChip = ({ available }: { available: number }) => {
  const isSoldOut = available === 0;

  return (
    <Chip
      size="small"
      label={isSoldOut ? 'Sold out' : `Only ${available} left!`}
      sx={{
        bgcolor: isSoldOut ? 'error.light' : 'success.light',
        color: isSoldOut ? 'error.main' : 'success.main',
        fontFamily: MONOSPACE_FONT,
        fontWeight: 600,
      }}
    />
  );
};

export default AvailabilityChip;
