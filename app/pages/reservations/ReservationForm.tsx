// packages
import { useState, type SubmitEvent } from 'react';
import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { z } from 'zod';

// constants
import { MONOSPACE_FONT } from '../../core/constants/fonts';

// contracts
import type { Tier } from '../../core/http/types';
import { reservationFormSchema, type ReservationFormValues } from '../../core/schemas/reservationForm';

// utils
import { formatPrice } from '../../utils/formatPrice';

type FieldErrors = Partial<Record<keyof ReservationFormValues, string[]>>;

const ReservationForm = ({
  onCancel,
  onSubmit,
  tier,
}: {
  onCancel: () => void;
  onSubmit: (values: ReservationFormValues) => void;
  tier: Tier;
}) => {
  const [errors, setErrors] = useState<FieldErrors>({});
  const available = tier.available ?? 0;

  const handleOnSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = reservationFormSchema(available).safeParse(Object.fromEntries(new FormData(event.currentTarget)));

    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }

    setErrors({});
    onSubmit(result.data);
  };

  return (
    <form noValidate onSubmit={handleOnSubmit}>
      <DialogTitle sx={{ fontWeight: 600 }}>
        Reserve {tier.name}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          <b style={{ fontFamily: MONOSPACE_FONT }}>{formatPrice(tier.price)}</b> per ticket ·
          {' '}
          <b style={{ fontFamily: MONOSPACE_FONT }}>{available}</b> left
        </Typography>
        <Stack spacing={2.5}>
          <TextField
            defaultValue={1}
            error={Boolean(errors.quantity)}
            helperText={errors.quantity?.[0] ?? `Up to ${available} tickets`}
            label="Quantity"
            name="quantity"
            type="number"
            slotProps={{
              htmlInput: {
                max: available,
                min: 1,
                step: 1,
              },
            }}
          />
          <TextField
            autoComplete="name"
            error={Boolean(errors.name)}
            helperText={errors.name?.[0]}
            label="Full name"
            name="name"
          />
          <TextField
            autoComplete="email"
            error={Boolean(errors.email)}
            helperText={errors.email?.[0]}
            label="Email"
            name="email"
            type="email"
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ pb: 3, px: 3 }}>
        <Button onClick={onCancel} color="secondary">
          Cancel
        </Button>
        <Button type="submit" variant="contained" disableElevation>
          Reserve
        </Button>
      </DialogActions>
    </form>
  );
};

export default ReservationForm;
