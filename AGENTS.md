# AGENTS.md

## Purpose
Smart Campus room availability checker (React + TypeScript + Vite, built in Bolt.new). A student picks a fictional room and a time slot and sees whether it is available. An optional "Explain availability" box shows a short mock explanation. Prototype only: fictional data, fixed clock 11:30, no booking is ever saved.

## Architecture
- src/lib/availability.ts: checkAvailability(room, interval, currentMinutes). Source of truth for the decision and the reason texts.
- src/lib/time.ts: minutes/label helpers. 00:00 as an end time means 1440.
- src/lib/roomData.ts, types.ts: four fictional rooms and the shared types.
- src/lib/explain.ts: ReasonCode, deriveReasonCode (maps reason texts to a code), input and output validation, fallbackExplanation, explainAvailability (timeout 3 s, never throws).
- src/lib/mockAdapter.ts: mock adapter (no network, no LLM) and demo variants selected by the ?mockMode URL parameter.
- src/App.tsx and src/components/*: UI. ExplainPanel.tsx shows the explanation box.
- Tests (Vitest, 49): availability.test.ts (25), explain.test.ts (13), explain.regression.test.ts (6), time.test.ts (5).

## Setup and commands
- Install: npm install
- Run: npm run dev
- Safe commands: npx vitest run, npm run typecheck, npm run lint, npm run build, npm audit (read-only).

## Acceptance criteria (must stay true after every change)
- AC1: Booking rules in availability.ts are unchanged: start before end, start after the current time, at most 120 minutes, blocked room rejected, overlaps rejected (touching is allowed), room data never mutated.
- AC2: The explanation never contradicts the decision of checkAvailability. The Available/Unavailable card is the only confirmed status.
- AC3: Invalid input, adapter error, timeout or invalid adapter output gives a deterministic fallback text. explainAvailability never throws.
- AC4: No backend, login, database, API keys, real personal data or new dependencies.
- AC5: The explanation sits in a separate box labelled "not a booking confirmation" and the result card is not changed.

## Coding conventions
- Prefer small pure functions in src/lib. Components only render and call them.
- TypeScript strict. No any. No new dependencies without approval.
- Use at most one pattern, and only for a concrete problem. Zero patterns is a valid answer.
- One change at a time. Keep changes minimal.

## Test expectations
- Run npx vitest run before and after every change and report executed / passed / failed exactly as printed.
- Add a focused test for every changed behavior. Changes to reason texts need tests that check the text, not only the decision.
- Never weaken, skip or delete an existing assertion.
- Never say a test passed without running it. Say which checks were not run.

## Forbidden without my explicit approval
- Secrets, API keys or real personal data in code, docs or prompts.
- Publish, deployment or hosting changes.
- Adding, removing or upgrading dependencies (including npm audit fix).
- Editing .bolt/, package.json or config files (vite, tsconfig, eslint, tailwind).
- Destructive commands (rm, git reset, overwriting files outside the task).
- Changing roomData.ts, availability.ts or existing tests, except in a task that names them.

## Review gate
1. Show the list of changed files and the diff.
2. Report command output exactly as printed.
3. Wait for my approval before the next step.

## Known limitations (accepted, do not "fix" silently)
- The clock is fixed at 11:30 (CURRENT_MINUTES = 690 in App.tsx).
- The timeline draws 07:00-22:00 only, so a slot after 22:00 has no visible bar.
- The ?mockMode URL parameter is a demo switch for the fallback path.