// packages
import moment from 'moment';
import { describe, expect, it } from 'vitest';

// utils
import { formatDate, formatDateTime } from './formatDate';

const iso = '2026-10-10T18:00:00.000Z';

describe('formatDate', () => {
  it('should format an ISO date in local time', () => {
    expect(formatDate(iso)).toBe(moment(iso).format('ll'));
    expect(formatDateTime(iso)).toBe(moment(iso).format('lll'));
  });

  it('should include the month name and the year', () => {
    expect(formatDate(iso)).toMatch(/Oct \d{1,2}, 2026/);
  });
});
