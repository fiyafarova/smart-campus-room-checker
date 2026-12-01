import { MINUTES_PER_DAY, minutesToLabel } from './time';
import { MAX_BOOKING_MINUTES } from './availability';
import type { ValidationResult } from './types';

export type ReasonCode =
  | 'AVAILABLE'
  | 'INVALID_INTERVAL'
  | 'START_NOT_AFTER_NOW'
  | 'TOO_LONG'
  | 'ROOM_BLOCKED'
  | 'OVERLAP';

export interface ExplainInput {
  roomLabel: string;
  startMinutes: number;
  endMinutes: number;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}

export type ExplainAdapter = (
  input: ExplainInput
) => Promise<{ explanation: string }>;

export type ExplainSource = 'generated' | 'fallback';

export interface ExplainResult {
  explanation: string;
  source: ExplainSource;
}

/**
 * Maps the exact reason texts produced by checkAvailability to a coarse code.
 * Priority when several reasons apply: ROOM_BLOCKED, INVALID_INTERVAL,
 * START_NOT_AFTER_NOW, TOO_LONG, OVERLAP.
 */
export function deriveReasonCode(result: ValidationResult): ReasonCode {
  const reasons = result.reasons;
  if (
    reasons.some(
      (r) => r === 'This room is currently blocked and cannot be booked.'
    )
  ) {
    return 'ROOM_BLOCKED';
  }
  if (
    reasons.some((r) => r.startsWith('Start and end times must be provided.')) ||
    reasons.some((r) => r === 'End time must be later than start time.')
  ) {
    return 'INVALID_INTERVAL';
  }
  if (
    reasons.some((r) =>
      r.startsWith('Start time must be after the current time (')
    )
  ) {
    return 'START_NOT_AFTER_NOW';
  }
  if (
    reasons.some((r) => /Booking length is \d+ min, which exceeds the 120-minute maximum\./.test(r))
  ) {
    return 'TOO_LONG';
  }
  if (reasons.some((r) => r.startsWith('Interval overlaps existing booking(s): '))) {
    return 'OVERLAP';
  }
  return result.decision === 'available' ? 'AVAILABLE' : 'INVALID_INTERVAL';
}

const SAFE_LABEL = /^[A-Za-z0-9 -]{1,60}$/;

const REASON_CODES: readonly ReasonCode[] = [
  'AVAILABLE',
  'INVALID_INTERVAL',
  'START_NOT_AFTER_NOW',
  'TOO_LONG',
  'ROOM_BLOCKED',
  'OVERLAP',
];

export function validateExplainInput(input: unknown): ExplainInput {
  if (typeof input !== 'object' || input === null) {
    throw new Error('Input must be an object.');
  }
  const raw = input as Record<string, unknown>;

  const roomLabel = raw.roomLabel;
  if (typeof roomLabel !== 'string' || roomLabel.length === 0) {
    throw new Error('roomLabel must be a non-empty string.');
  }
  if (roomLabel.length > 60) {
    throw new Error('roomLabel must be at most 60 characters.');
  }
  if (!SAFE_LABEL.test(roomLabel)) {
    throw new Error('roomLabel must contain only letters, digits, spaces and hyphens.');
  }

  const startMinutes = raw.startMinutes;
  if (
    typeof startMinutes !== 'number' ||
    !Number.isInteger(startMinutes) ||
    startMinutes < 0 ||
    startMinutes > MINUTES_PER_DAY
  ) {
    throw new Error('startMinutes must be an integer between 0 and 1440.');
  }

  const endMinutes = raw.endMinutes;
  if (
    typeof endMinutes !== 'number' ||
    !Number.isInteger(endMinutes) ||
    endMinutes < 0 ||
    endMinutes > MINUTES_PER_DAY
  ) {
    throw new Error('endMinutes must be an integer between 0 and 1440.');
  }

  const isAvailable = raw.isAvailable;
  if (typeof isAvailable !== 'boolean') {
    throw new Error('isAvailable must be a boolean.');
  }

  const reasonCode = raw.reasonCode as ReasonCode;
  if (typeof reasonCode !== 'string' || !REASON_CODES.includes(reasonCode)) {
    throw new Error('reasonCode must be a known reason code.');
  }

  if (isAvailable !== (reasonCode === 'AVAILABLE')) {
    throw new Error('isAvailable must match reasonCode (AVAILABLE only with true).');
  }

  return { roomLabel, startMinutes, endMinutes, isAvailable, reasonCode };
}

/** Plain text only: 1–240 chars, at most two sentences, no <, > or markdown, no availability contradiction. */
export function validateExplanation(output: unknown, input: ExplainInput): string {
  if (typeof output !== 'object' || output === null) {
    throw new Error('Output must be an object.');
  }
  const explanation = (output as { explanation?: unknown }).explanation;
  if (typeof explanation !== 'string') {
    throw new Error('explanation must be a string.');
  }
  if (explanation.length < 1 || explanation.length > 240) {
    throw new Error('explanation must be 1-240 characters.');
  }
  const sentences = explanation
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (sentences.length > 2) {
    throw new Error('explanation must be at most two sentences.');
  }
  if (/[<>]|[*_`~#]|\[|\]/.test(explanation)) {
    throw new Error('explanation must be plain text (no markup or markdown).');
  }
  const lower = explanation.toLowerCase();
  const saysAvailable = /\b(available|free|open|bookable)\b/.test(lower);
  const saysUnavailable =
    /\b(unavailable|not available|not free|not open|blocked|booked|overlap|conflict)\b/.test(
      lower
    );
  if (input.isAvailable && saysUnavailable) {
    throw new Error('explanation contradicts isAvailable=true.');
  }
  if (!input.isAvailable && saysAvailable && !saysUnavailable) {
    throw new Error('explanation contradicts isAvailable=false.');
  }
  return explanation;
}

/** Fixed deterministic text per reason code — no LLM involved. */
export function fallbackExplanation(input: ExplainInput): string {
  const inDay = (n: number) => Number.isInteger(n) && n >= 0 && n <= MINUTES_PER_DAY;
  // A cleared time input arrives as NaN: leave the times out instead of printing "NaN:NaN".
  const slot =
    inDay(input.startMinutes) && inDay(input.endMinutes)
      ? ` from ${minutesToLabel(input.startMinutes)} to ${minutesToLabel(input.endMinutes)}`
      : '';
  const room = SAFE_LABEL.test(input.roomLabel) ? input.roomLabel : 'This room';
  switch (input.reasonCode) {
    case 'AVAILABLE':
      return `${room} is available${slot}. This slot meets all booking rules.`;
    case 'INVALID_INTERVAL':
      return `${room} cannot be booked${slot} because the interval is invalid. The end time must be later than the start time.`;
    case 'START_NOT_AFTER_NOW':
      return `${room} cannot be booked${slot} because the start time is not after the current time. Pick a later start.`;
    case 'TOO_LONG':
      return `${room} cannot be booked${slot} because the booking is longer than the ${MAX_BOOKING_MINUTES}-minute maximum. Split it into shorter slots.`;
    case 'ROOM_BLOCKED':
      return `${room} cannot be booked${slot} because the room is currently blocked. Choose another room.`;
    case 'OVERLAP':
      return `${room} cannot be booked${slot} because the interval overlaps an existing booking. Pick a free slot.`;
  }
}

/** Never throws. Returns fallback text on invalid input, adapter failure, timeout or invalid output. */
export async function explainAvailability(
  input: ExplainInput,
  adapter: ExplainAdapter,
  timeoutMs = 3000
): Promise<ExplainResult> {
  let validated: ExplainInput;
  try {
    validated = validateExplainInput(input);
  } catch {
    return { explanation: fallbackExplanation(input), source: 'fallback' };
  }
  try {
    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Adapter timed out.')), timeoutMs);
    });
    const output = await Promise.race([adapter(validated), timeout]);
    const explanation = validateExplanation(output, validated);
    return { explanation, source: 'generated' };
  } catch {
    return { explanation: fallbackExplanation(validated), source: 'fallback' };
  }
}