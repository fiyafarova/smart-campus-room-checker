import { MINUTES_PER_DAY, minutesToLabel } from './time';
import type { Interval, Room, ValidationResult } from './types';

export const MAX_BOOKING_MINUTES = 120;

/**
 * Core availability check implementing AC1–AC5.
 * Pure function: never mutates room or booking data (AC5).
 */
export function checkAvailability(
  room: Room,
  interval: Interval,
  currentMinutes: number
): ValidationResult {
  const { start, end } = interval;
  const reasons: string[] = [];

  // AC1: valid interval bounds and start after current time
  if (!(Number.isFinite(start) && Number.isFinite(end))) {
    reasons.push('Start and end times must be provided.');
    return { decision: 'unavailable', reasons };
  }
  if (!(0 <= start && start < end && end <= MINUTES_PER_DAY)) {
    reasons.push('End time must be later than start time.');
    return { decision: 'unavailable', reasons };
  }
  if (start <= currentMinutes) {
    reasons.push(
      `Start time must be after the current time (${minutesToLabel(currentMinutes)}).`
    );
  }

  // AC2: reject bookings longer than 120 minutes
  if (end - start > MAX_BOOKING_MINUTES) {
    reasons.push(
      `Booking length is ${end - start} min, which exceeds the 120-minute maximum. Shorten it by at least ${end - start - MAX_BOOKING_MINUTES} min.`
    );
  }

  // AC3: reject when room is blocked
  if (room.blocked) {
    reasons.push('This room is currently blocked and cannot be booked.');
  }

  // AC4: reject overlap with existing bookings (touching endpoints allowed)
  // Skip when the room is already blocked (AC3) — the blocked reason is sufficient.
  const overlaps = room.blocked
    ? []
      : [...room.bookings].sort((a, b) => a.start - b.start).filter(
        (b) => start < b.end && b.start < end
      );
  if (overlaps.length > 0) {
    const labels = overlaps
      .map((b) => `${minutesToLabel(b.start)}–${minutesToLabel(b.end)}`)
      .join(', ');
    reasons.push(`Interval overlaps existing booking(s): ${labels}.`);
  }

  if (reasons.length > 0) {
    return { decision: 'unavailable', reasons };
  }
  return { decision: 'available', reasons: [] };
}
