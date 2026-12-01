# Issue tracker (local)

| ID | Title | Owner | Labels | Status |
|----|-------|-------|--------|--------|
| #1 | Improve feedback for invalid duration over 120 minutes | Sofiya Safarova | bug, ux | Open |
| #2 | Add a regression test for 121 minutes | Sofiya Safarova | test | Open (related to #1) |

## Issue #1: Improve feedback for invalid duration over 120 minutes

Current behavior
For Engineering Lab 104, start 16:00 and a length of 121 minutes, the app shows: “Booking length is 121 min, which exceeds the 120-minute maximum.” It says what is wrong, but not how much to cut.

Expected behavior
The existing message is kept and one short sentence is added: “Booking length is 121 min, which exceeds the 120-minute maximum. Shorten it by at least 1 min.” The number of minutes to remove is calculated from the entered length.

Acceptance criteria
- 121 minutes shows the new message and the reason code stays TOO_LONG.
- 120 minutes is still accepted (AC2) and 0 minutes still shows the old invalid-interval message.
- Booking logic, room data and existing bookings are not changed (AC5).
- The message still starts with “Booking length is”, so deriveReasonCode and the existing test R12 keep working.
- All 59 existing tests still pass.

Out of scope: any change to overlap, blocked-room or start-time rules.
Related: #2.

## Issue #2: Add a regression test for 121 minutes

Problem
The 120-minute limit has no test that checks the message text, so a later change could break the feedback without any failing test.

Acceptance criteria
- A test for 121 minutes checks the reason code TOO_LONG and the “Shorten it by” text.
- Tests for 0 and 120 minutes cover the edges of AC2.
- The room data is the same before and after the checks (AC5).
- The new test checks the exact sentence “Shorten it by at least 1 min” and does not replace R12.
- npx vitest run passes.

Related: #1. Do not change booking logic in this issue.
