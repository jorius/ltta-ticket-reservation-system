// packages
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

// schemas
import { reservationFormSchema } from './reservationForm';

const valid = {
  email: 'jane@example.com',
  name: 'Jane Doe',
  quantity: '2',
};

const errorsFor = (values: Record<string, unknown>, available = 5) => {
  const result = reservationFormSchema(available).safeParse(values);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
};

describe('reservationFormSchema', () => {
  it('should accept valid values', () => {
    expect(reservationFormSchema(5).parse(valid)).toEqual({ ...valid, quantity: 2 });
  });

  it('should require a real looking email (spec #3)', () => {
    expect(errorsFor({ ...valid, email: '' }).email).toEqual(['Enter a valid email address']);
    expect(errorsFor({ ...valid, email: 'jane@' }).email).toEqual(['Enter a valid email address']);
  });

  it('should require a name with at least 3 characters (spec #3)', () => {
    expect(errorsFor({ ...valid, name: '  Jo ' }).name).toEqual(['Enter your full name (at least 3 characters)']);
  });

  it('should require a whole, positive quantity that fits what is left', () => {
    expect(errorsFor({ ...valid, quantity: '0' }).quantity).toEqual(['Reserve at least 1 ticket']);
    expect(errorsFor({ ...valid, quantity: '1.5' }).quantity).toEqual(['Whole tickets only']);
    expect(errorsFor({ ...valid, quantity: '6' }).quantity).toEqual(['Only 5 left']);
  });
});
