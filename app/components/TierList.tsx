// packages
import { useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  Typography,
} from '@mui/material';

// components
import AvailabilityChip from './AvailabilityChip';
import ReservationForm from '../pages/reservations/ReservationForm';

// constants
import { MONOSPACE_FONT } from '../core/constants/fonts';

// contracts
import type { ReservationFormValues } from '../core/schemas/reservationForm';
import type { Tier } from '../core/http/types';

// utils
import { formatPrice } from '../utils/formatPrice';

const TierList = ({
  onReserve,
  tiers,
}: {
  onReserve?: (tier: Tier, values: ReservationFormValues) => void;
  tiers: Tier[];
}) => {
  const [selectedTier, setSelectedTier] = useState<Tier | null>(null);
  const closeDialog = () => setSelectedTier(null);

  const handleOnSelectTier = (tier: Tier) => {
    setSelectedTier(tier)
  }

  const handleOnReserve = (tier: Tier, values: { email: string; name: string; quantity: number; }) => {
    if (onReserve) {
      onReserve(tier, values);
    }

    closeDialog();
    return;
  }

  return (
    <>
      <Box
        sx={{
          alignItems: 'center',
          columnGap: 3,
          display: 'grid',
          gridTemplateColumns: {
            sm: 'minmax(0, 1fr) auto auto auto',
            xs: 'minmax(0, 1fr) auto',
          },
        }}
      >
        {tiers.map((tier) => (
          <Box
            key={tier.id}
            sx={{
              alignItems: 'center',
              display: 'grid',
              gridColumn: '1 / -1',
              gridTemplateColumns: 'subgrid',
              px: 2,
              py: 1.5,
              rowGap: 1,
              '&:nth-of-type(odd)': {
                bgcolor: 'background.default',
              },
            }}
          >
            <Typography variant="subtitle1" sx={{ color: 'text.secondary' }}>
              {tier.name}
            </Typography>
            <Typography
              sx={{
                fontFamily: MONOSPACE_FONT,
                fontWeight: 600,
                justifySelf: 'end',
              }}
            >
              {formatPrice(tier.price)}
            </Typography>
            <Box sx={{ justifySelf: { sm: 'end' } }}>
              {tier.available !== undefined && <AvailabilityChip available={tier.available} />}
            </Box>
            <Button
              disabled={tier.available === 0}
              onClick={() => handleOnSelectTier(tier)}
              variant="contained"
              disableElevation
              sx={{ justifySelf: 'end' }}
            >
              Reserve
            </Button>
          </Box>
        ))}
      </Box>

      <Dialog
        fullWidth
        maxWidth="xs"
        onClose={closeDialog}
        open={selectedTier !== null}
        slotProps={{
          paper: {
            sx: {
              border: 2,
              borderColor: 'secondary.main',
              boxShadow: (theme) => `6px 6px 0 ${theme.palette.secondary.main}`,
            },
          },
        }}
      >
        {selectedTier && (
          <ReservationForm
            onCancel={closeDialog}
            onSubmit={(values) => handleOnReserve(selectedTier, values)}
            tier={selectedTier}
          />
        )}
      </Dialog>
    </>
  );
};

export default TierList;
