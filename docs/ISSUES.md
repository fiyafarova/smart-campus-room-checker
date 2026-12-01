# Issue tracker (local)

| ID | Title | Owner | Labels | Status |
|----|-------|-------|--------|--------|
| #1 | Improve feedback for invalid duration over 120 minutes | Sofiya Safarova | bug, ux | Open |
| #2 | Add a regression test for 121 minutes | Sofiya Safarova | test | Open (related to #1) |
| #3 | Improve contrast of the “Maintenance” label on the blocked-room timeline | Sofiya Safarova | ux, accessibility | Open (found in review of PR #1, not part of this PR) |
| #4 | Show requested slots after 22:00 on the timeline | Sofiya Safarova | ux | Open (found in review of PR #1, not part of this PR) |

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

## Issue #3: Improve contrast of the “Maintenance” label on the blocked-room timeline

Current behavior
On Science Seminar Room 310 the timeline shows a brown bar. The small “Maintenance” label on the left is dark red on brown and is hard to read. Reported by the reviewer, Dilnaz Tubekbayeva, in the review of PR #1.

Expected behavior
The label is easy to read. Target: a contrast ratio of at least 4.5:1 (WCAG AA for normal text).

Acceptance criteria
- The “Maintenance” label is readable on the blocked bar.
- The “Room blocked” text and the “Maintenance” label have a similar visual weight (reviewer comment R2).
- The blocked-room decision and its message do not change.
- All tests still pass.

Out of scope for PR #1. Related: #1 (found during its review).

## Issue #4: Show requested slots after 22:00 on the timeline

Current behavior
A booking from 22:00 to 00:00 is accepted by the rules (the end of the day is allowed), but the timeline only shows 07:00 to 22:00. The requested slot appears as a very thin line at the right edge. Reported by the reviewer, Dilnaz Tubekbayeva, in the review of PR #1.

Expected behavior
The requested slot is shown as a proper interval, either by extending the timeline to 24:00 or by adjusting the drawing for slots after 22:00.

Acceptance criteria
- A requested slot from 22:00 to 00:00 is visible with a readable width.
- Existing bookings keep their correct positions.
- Availability decisions and messages do not change.
- All tests still pass.

Out of scope for PR #1. Related: #1 (found during its review).
