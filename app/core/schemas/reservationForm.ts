// packages
import { z } from 'zod';

export const reservationFormSchema = (available: number) => z.object({
  email: z.email('Enter a valid email address'),
  name: z.string().trim().min(3, 'Enter your full name (at least 3 characters)'),
  quantity: z.coerce
    .number('Enter a number')
    .int('Whole tickets only')
    .positive('Reserve at least 1 ticket')
    .max(available, `Only ${available} left`),
});

export type ReservationFormValues = z.infer<ReturnType<typeof reservationFormSchema>>;
