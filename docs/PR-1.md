# Pull request #1: Improve feedback for duration over 120 minutes

Branch: fix/duration-feedback into main
Author: Sofiya Safarova
Reviewer: Dilnaz Tubekbayeva (review requested, not approved yet)
Status: Open
Closes: #1 and #2 (see docs/ISSUES.md)

## Problem
When a booking is longer than 120 minutes, the app only says that the limit is exceeded. It does not say how much to cut.

## What changed
| File | Change |
|------|--------|
| src/lib/availability.ts | One line (36): the message now ends with “Shorten it by at least N min.”, where N = length minus 120 |
| src/lib/duration.feedback.test.ts | New file, 5 tests (D01 to D05) for 0, 120, 121 and 150 minutes and for unchanged bookings |

Commits: e1cb242 (fix, #1) and d95f7ff (tests, #2). Baseline: 06f14e4.
Not changed: booking rules, roomData.ts, existing tests, explain.ts.

## Test evidence
- Baseline (06f14e4): 59 passed, 5 files.
- New tests against the old availability.ts: 2 failed (D03, D04), 3 passed. So they detect the missing feedback.
- This branch: 64 passed, 6 files. Typecheck passes. Lint passes with the known warning about TypeScript 5.6.3.
- My first test run after the fix did not start, because npm install had not been run in the folder. After npm install the result was 59 passed.
- Screenshots: before S05, after S10.

## Risks
- The Explain feature finds the TOO_LONG reason by matching the start of the message in explain.ts (line 60). The new text only adds a sentence at the end, and the existing test R12 still passes.
- The number 120 is written inside the message text and also kept in MAX_BOOKING_MINUTES. If the limit changes, both must be updated.

## Rollback
git revert e1cb242 (and d95f7ff for the tests).

## Review checklist
- [ ] Issue is clear and linked to the PR
- [ ] Diff is focused, no secrets or unrelated changes
- [ ] Required tests pass and evidence is visible
- [ ] Reviewer questions are answered
- [ ] Human reviewer approves before merge
