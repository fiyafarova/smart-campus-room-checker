# Project memory

## Product intent & audience

- Smart Campus Room Availability Checker — a front-end app to check campus room availability by time interval and explain why a room is/isn't available.
- UI demo purposes: mock-only, no real bookings or personal data.

## Brand personality & voice

- Clear, safety-conscious, production-grade; explanations are concise and deterministic when no adapter answer is available.
- UI explicitly labels mock output as "mock" and disclaims it as "not a booking confirmation".

## Visual design & UX direction

- Stack: Vite + React (JSX) + Tailwind CSS + Lucide React icons; `@/` alias to `src/`.
- Result flow: existing Available/Unavailable card preserved unchanged; new "Explain availability" panel renders beside/below it, only after a check.
- ExplainPanel: button triggers generation; loading state; separate answer box titled "Generated explanation (mock), not a booking confirmation"; fallback text shown with "Fallback (deterministic)" label.
- Reset explanation when room or times change.
- Keep production-quality, non-cookie-cutter visuals (per `.bolt/prompt`).

## Decisions, constraints & rationale

- `src/lib/availability.ts` `checkAvailability` is the single source of truth; never modify availability logic, roomData.ts, booking rules, or availability tests.
- No login, no database, no real personal data, no API keys in client, no `@supabase/supabase-js`.
- New `src/lib/explain.ts`: `ReasonCode` union (`AVAILABLE | INVALID_INTERVAL | START_NOT_AFTER_NOW | TOO_LONG | ROOM_BLOCKED | OVERLAP`); `ExplainInput`; `deriveReasonCode` maps existing availability reason texts with priority ROOM_BLOCKED > INVALID_INTERVAL > START_NOT_AFTER_NOW > TOO_LONG > OVERLAP; strict `validateExplainInput` and `validateExplanation` (1–240 chars, ≤2 sentences, plain text, no contradiction); deterministic `fallbackExplanation`; `explainAvailability(input, adapter, timeoutMs=3000)` never throws, returns `{ explanation, source: 'fallback' | 'generated' }`.
- New `src/lib/mockAdapter.ts`: mock adapter builds ≤2 sentences from input fields only, no invented booking details; exports helpers `slowAdapter`, `throwingAdapter`, `invalidOutputAdapter`.
- New `src/components/ExplainPanel.tsx`; minimal wiring in `App.tsx`; `ResultCard.tsx` left untouched.
- No tests written for the new feature (deferred).
- Matched reason texts from availability.ts:
  - ROOM_BLOCKED: "This room is currently blocked and cannot be booked."
  - INVALID_INTERVAL: "Start and end times must be provided.", "End time must be later than start time."
  - START_NOT_AFTER_NOW: "Start time must be after the current time (HH:MM)." (prefix; label varies)
  - TOO_LONG: "Booking length is X min, which exceeds the 120-minute maximum." (numeric X)
  - OVERLAP: "Interval overlaps existing booking(s): HH:MM–HH:MM, …" (prefix; labels vary)
  - AVAILABLE: no reasons, decision "available".
- Verification: `npx vitest run`, `npm run typecheck`, `npm run lint`, `npm run build` all passed (exit 0).

## Open questions & assumptions

- Assumes future real adapter will conform to same `{ explanation }` contract and pass `validateExplanation`; timeout/fallback covers failures.
- Whether to later add tests for explain/mockAdapter/ExplainPanel remains open (currently deferred by instruction).
- Browserslist "caniuse-lite outdated" advisory noted as non-blocking.