import { describe, it, expect } from 'vitest';
import { checkAvailability } from './availability';
import { deriveReasonCode } from './explain';
import type { ReasonCode } from './explain';
import { rooms } from './roomData';
import { labelToMinutes } from './time';
import type { Interval, Room } from './types';

const NOW = 690; // 11:30, fixed — never the real clock

const roomById = (id: string): Room => {
  const room = rooms.find((r) => r.id === id);
  if (!room) throw new Error(`Fixture ${id} missing`);
  return structuredClone(room);
};

// Each case runs the real checkAvailability, so a reworded reason text in
// availability.ts breaks the matching row instead of silently changing the code.
const cases: Array<[string, string, Interval, ReasonCode]> = [
  ['R10: free slot touching a booking', 'eng-104', { start: 960, end: 1020 }, 'AVAILABLE'],
  ['R11: overlap with an existing booking', 'eng-104', { start: 900, end: 990 }, 'OVERLAP'],
  ['R12: 200 minutes, no overlap', 'bus-015', { start: 700, end: 900 }, 'TOO_LONG'],
  ['R13: start at 10:00, before now', 'eng-104', { start: 600, end: 660 }, 'START_NOT_AFTER_NOW'],
  ['R14: end before start', 'eng-104', { start: 780, end: 720 }, 'INVALID_INTERVAL'],
  ['R15: blank start input (NaN)', 'eng-104', { start: labelToMinutes(''), end: 780 }, 'INVALID_INTERVAL'],
  ['R16: blocked room', 'sci-310', { start: 720, end: 780 }, 'ROOM_BLOCKED'],
];

describe('deriveReasonCode against the real checkAvailability texts', () => {
  it.each(cases)('%s', (_name, roomId, interval, expected) => {
    const result = checkAvailability(roomById(roomId), interval, NOW);
    expect(deriveReasonCode(result)).toBe(expected);
  });
});