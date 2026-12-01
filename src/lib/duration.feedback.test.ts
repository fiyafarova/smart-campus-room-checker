import { describe, expect, it } from 'vitest';
import { checkAvailability, MAX_BOOKING_MINUTES } from './availability';
import { rooms } from './roomData';
import { labelToMinutes } from './time';

const lab = rooms.find((r) => r.id === 'eng-104')!;
const now = labelToMinutes('11:30');
const start = labelToMinutes('16:00');

describe('duration feedback (Issue #1 and #2)', () => {
  it('D01: 0 min keeps the invalid-interval message', () => {
    const r = checkAvailability(lab, { start, end: start }, now);
    expect(r.decision).toBe('unavailable');
    expect(r.reasons).toContain('End time must be later than start time.');
  });

  it('D02: exactly 120 min is available (touches the 14:00-16:00 booking)', () => {
    const r = checkAvailability(lab, { start, end: start + MAX_BOOKING_MINUTES }, now);
    expect(r.decision).toBe('available');
  });

  it('D03: 121 min says how many minutes to cut', () => {
    const r = checkAvailability(lab, { start, end: start + 121 }, now);
    expect(r.decision).toBe('unavailable');
    expect(r.reasons).toContain(
      'Booking length is 121 min, which exceeds the 120-minute maximum. Shorten it by at least 1 min.'
    );
  });

  it('D04: 150 min says to cut 30 minutes', () => {
    const r = checkAvailability(lab, { start, end: start + 150 }, now);
    expect(r.reasons.join(' ')).toContain('Shorten it by at least 30 min.');
  });

  it('D05: checks do not change the existing bookings (AC5)', () => {
    const before = structuredClone(lab);
    checkAvailability(lab, { start, end: start + 121 }, now);
    checkAvailability(lab, { start, end: start + 120 }, now);
    checkAvailability(lab, { start, end: start }, now);
    expect(lab).toEqual(before);
    expect(lab.bookings.map((b) => [b.start, b.end])).toEqual([[480, 600], [840, 960]]);
  });
});
