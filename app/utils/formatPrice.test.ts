// packages
import { describe, expect, it } from 'vitest';

// utils
import { formatPrice } from './formatPrice';

describe('formatPrice', () => {
  it('should format a number as USD', () => {
    expect(formatPrice(150)).toBe('$150.00');
    expect(formatPrice(1234.5)).toBe('$1,234.50');
  });
});
