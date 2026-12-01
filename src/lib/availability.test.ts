import { describe, expect, it } from 'vitest';
import { checkAvailability } from './availability';
import { rooms } from './roomData';
import { labelToMinutes } from './time';
import type { Booking, Decision, Interval, Room } from './types';

interface MakeRoomArgs {
  blocked?: boolean;
  bookings?: Array<Pick<Booking, 'start' | 'end'> & Partial<Booking>>;
}

function makeRoom({
  blocked = false,
  bookings = [{ start: 600, end: 660 }],
}: MakeRoomArgs = {}): Room {
  return {
    id: 'room-1',
    name: 'Atlas',
    building: 'North Wing',
    capacity: 8,
    blocked,
    bookings: bookings.map((b, i) => ({
      id: b.id ?? `bk-${i + 1}`,
      title: b.title ?? 'Existing',
      start: b.start,
      end: b.end,
    })),
  };
}

interface CanBookArgs {
  start: number;
  end: number;
  now?: number;
  blocked?: boolean;
  bookings?: Array<Pick<Booking, 'start' | 'end'> & Partial<Booking>>;
}

function canBook({
  start,
  end,
  now = 540,
  blocked = false,
  bookings = [{ start: 600, end: 660 }],
}: CanBookArgs): Decision {
  const room = makeRoom({ blocked, bookings });
  const interval: Interval = { start, end };
  return checkAvailability(room, interval, now).decision;
}

describe('checkAvailability (AC1-AC5)', () => {
  it('T01 AC4: touching after is available', () => {
    expect(canBook({ start: 660, end: 720 })).toBe('available');
  });

  it('T02 AC1: starts now is unavailable', () => {
    expect(canBook({ start: 540, end: 570 })).toBe('unavailable');
  });

  it('T03 AC1: zero duration is unavailable', () => {
    expect(canBook({ start: 720, end: 720 })).toBe('unavailable');
  });

  it('T04 AC1: reversed interval is unavailable', () => {
    expect(canBook({ start: 750, end: 720 })).toBe('unavailable');
  });

  it('T05 AC1: past day end is unavailable', () => {
    expect(canBook({ start: 1380, end: 1441 })).toBe('unavailable');
  });

  it('T06 AC2: exactly 120 min is available', () => {
    expect(canBook({ start: 720, end: 840 })).toBe('available');
  });

  it('T07 AC2: 121 min is unavailable', () => {
    expect(canBook({ start: 720, end: 841 })).toBe('unavailable');
  });

  it('T08 AC4: touching before is available', () => {
    expect(canBook({ start: 570, end: 600 })).toBe('available');
  });

  it('T09 AC4: partial overlap is unavailable', () => {
    expect(canBook({ start: 630, end: 690 })).toBe('unavailable');
  });

  it('T10 AC4: contains booking is unavailable', () => {
    expect(canBook({ start: 570, end: 690 })).toBe('unavailable');
  });

  it('T11 AC4: inside booking is unavailable', () => {
    expect(canBook({ start: 615, end: 645 })).toBe('unavailable');
  });

  it('T12 AC4: identical to booking is unavailable', () => {
    expect(canBook({ start: 600, end: 660 })).toBe('unavailable');
  });

  it('T13 AC3: blocked room is unavailable', () => {
    expect(canBook({ start: 660, end: 720, blocked: true })).toBe('unavailable');
  });

  it('T14 AC4: no bookings means available', () => {
    expect(canBook({ start: 630, end: 690, bookings: [] })).toBe('available');
  });

  it('T15 AC5: bookings and room are unchanged after the call', () => {
    const room = makeRoom();
    const before = JSON.parse(JSON.stringify(room));
    checkAvailability(room, { start: 630, end: 690 }, 540);
    expect(room).toEqual(before);
  });

  it('T16 AC1: end = 1440 is allowed', () => {
    expect(canBook({ start: 1380, end: 1440 })).toBe('available');
  });

  it('T17 AC1: one minute after now is available', () => {
    expect(canBook({ start: 541, end: 571 })).toBe('available');
  });

  it('T18 AC5: blocked room is unchanged after the call', () => {
    const room = makeRoom({ blocked: true });
    const before = JSON.parse(JSON.stringify(room));
    checkAvailability(room, { start: 630, end: 690 }, 540);
    expect(room).toEqual(before);
  });

  it('T19 AC4: filling the gap between two bookings is available', () => {
    const bookings = [{ start: 600, end: 660 }, { start: 720, end: 780 }];
    expect(canBook({ start: 660, end: 720, bookings })).toBe('available');
  });

  it('T20 AC4: one-minute overlap on either side is unavailable', () => {
    const bookings = [{ start: 600, end: 660 }, { start: 720, end: 780 }];
    expect(canBook({ start: 659, end: 720, bookings })).toBe('unavailable');
    expect(canBook({ start: 660, end: 721, bookings })).toBe('unavailable');
  });
    it('T21 AC5: unsorted bookings keep their order after the call', () => {
    const room = makeRoom({ bookings: [{ start: 720, end: 780 }, { start: 600, end: 660 }] });
    const before = JSON.parse(JSON.stringify(room));
    checkAvailability(room, { start: 630, end: 690 }, 540);
    expect(room).toEqual(before);
  });

  it('T22 AC5: real fixture rooms are unchanged after checks', () => {
    const before = JSON.parse(JSON.stringify(rooms));
    const intervals: Interval[] = [
      { start: 600, end: 720 },
      { start: 960, end: 1020 },
    ];
    for (const room of rooms) {
      for (const interval of intervals) {
        checkAvailability(room, interval, 540);
      }
    }
    expect(rooms).toEqual(before);
  });

  it('T23 AC3: blocked room reports the blocked reason', () => {
    const room = makeRoom({ blocked: true });
    const result = checkAvailability(room, { start: 660, end: 720 }, 540);
    expect(result.reasons).toEqual(['This room is currently blocked and cannot be booked.']);
  });

  it('T24 AC4: overlap reports the overlapping booking label', () => {
    const room = makeRoom({ bookings: [{ start: 840, end: 960 }] });
    const result = checkAvailability(room, { start: 900, end: 990 }, 690);
    expect(result.reasons).toEqual(['Interval overlaps existing booking(s): 14:00–16:00.']);
  });

  it('T25 AC1: blank start input reports the invalid-input reason', () => {
    const room = makeRoom();
    const result = checkAvailability(room, { start: labelToMinutes(''), end: 720 }, 540);
    expect(result.reasons).toEqual(['Start and end times must be provided.']);
  });
});
