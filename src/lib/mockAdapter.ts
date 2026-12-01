import { minutesToLabel } from './time';
import type { ExplainAdapter, ExplainInput } from './explain';

export type MockMode = 'ok' | 'slow' | 'error' | 'invalid';

/**
 * Demo-only mock mode, read once from the URL query parameter `mockMode`
 * ("ok" default, "slow", "error", "invalid"). No visible UI control.
 * Not for production use — forces adapter failures to demo the fallback path.
 */
export function getMockMode(searchParams: URLSearchParams): MockMode {
  const value = searchParams.get('mockMode');
  if (value === 'slow' || value === 'error' || value === 'invalid') return value;
  return 'ok';
}

/** Demo-only: pick the adapter variant for the current mockMode. */
export function adapterForMode(mode: MockMode): ExplainAdapter {
  switch (mode) {
    case 'slow':
      return slowAdapter;
    case 'error':
      return throwingAdapter;
    case 'invalid':
      return invalidOutputAdapter;
    default:
      return mockAdapter;
  }
}

/**
 * MOCK adapter for "Explain availability".
 * No LLM, no network call — the text is assembled only from the input fields.
 * Clearly labelled "mock": do not treat its output as real booking advice.
 */
export const mockAdapter: ExplainAdapter = async (
  input: ExplainInput
): Promise<{ explanation: string }> => {
  const start = minutesToLabel(input.startMinutes);
  const end = minutesToLabel(input.endMinutes);
  const explanation = input.isAvailable
    ? `Mock explanation: ${input.roomLabel} is free from ${start} to ${end}.`
    : `Mock explanation: ${input.roomLabel} is not available from ${start} to ${end} for this slot.`;
  return { explanation };
};

/** Test helper: resolves far later than any reasonable timeout. */
export const slowAdapter: ExplainAdapter = () => new Promise(() => undefined);

/** Test helper: always throws. */
export const throwingAdapter: ExplainAdapter = async () => {
  throw new Error('Mock adapter failure.');
};

/** Test helper: returns explanations that are invalid or contradict the input. */
export const invalidOutputAdapter: ExplainAdapter = async (
  input: ExplainInput
): Promise<{ explanation: string }> => {
  if (input.isAvailable) {
    return { explanation: 'The room is blocked and not available. It overlaps another booking.' };
  }
  return { explanation: 'The room is available and free to book. You may proceed with the booking. Enjoy!' };
};
