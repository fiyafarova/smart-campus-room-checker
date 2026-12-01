# Smart Campus Room Checker

Prototype that checks whether a fictional campus room is free for a time slot, with an optional mock "Explain availability" box. Fictional data only, no backend, no saved bookings. Current time is fixed at 11:30.

## Run
npm install
npm run dev

## Check
npx vitest run     (49 tests)
npm run typecheck
npm run lint
npm run build

## Where things are
Booking rules: src/lib/availability.ts. Explanation logic: src/lib/explain.ts and src/lib/mockAdapter.ts. UI: src/App.tsx and src/components. Rules for AI agents: AGENTS.md.

## Limits
Prototype only. The fixed clock, the 07:00-22:00 timeline window and the ?mockMode demo switch are listed in AGENTS.md.