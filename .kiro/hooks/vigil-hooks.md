# Vigil hooks

## On save
Run the scheduling tests after changes to `src/schedule.js` or `tests/schedule.test.mjs`.

Command: `npm test`

## Before submission
Check that the public demo still completes this path: create bequest, simulate +7 days, simulate +7 days again, open keeper view, reset demo.

## Documentation hook
When scheduling behavior changes, update `.kiro/specs/vigil/design.md` and the Devpost draft in the same commit.
