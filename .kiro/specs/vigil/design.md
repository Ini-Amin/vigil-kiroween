# Vigil design

## Architecture
Vigil is a static browser app for the hackathon build. The scheduling rule lives in `src/schedule.js` as a pure function so it can be tested without the DOM. `app.js` owns local state, rendering, import/export, and simulation controls.

## State model
- `lastCheckIn`: ISO timestamp for the latest confirmed check-in.
- `intervalDays`: days allowed before check-in becomes due.
- `graceDays`: extra days after the due date before release.
- `simulatedNow`: demo clock used by judges.
- `bequests`: sealed messages addressed to keepers.

## Scheduling states
- `protected`: current time is before the due date.
- `grace`: due date passed, release date not reached.
- `released`: release date reached.

## Interface
The candle is the main status object. Its wax height falls as the check-in deadline approaches, so the spooky visual carries functional meaning for the Costume Contest category. Keeper view stays locked until the released state.

## Testing strategy
Boundary tests cover the exact due instant and exact release instant. These are the highest-risk date arithmetic cases because an off-by-one error would either release too early or never release.
