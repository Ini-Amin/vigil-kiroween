# Vigil

Vigil is a digital legacy keeper built for Kiroween 2026. It lets a user seal bequests for trusted keepers, set a check-in interval, and release those bequests only after silence crosses a grace period.

## Live demo
https://ini-amin.github.io/vigil-kiroween/

## Repository
https://github.com/Ini-Amin/vigil-kiroween

## Demo flow
1. Create a bequest for a keeper.
2. Use the simulation controls to move time forward.
3. Watch the candle shrink as the check-in deadline approaches.
4. Cross the grace period and open the bequest in keeper view.
5. Reset the demo or export a JSON backup.

## Run locally
```bash
npm start
```

Then open `http://localhost:4173`.

## Test
```bash
npm test
```

## Project structure
- `index.html`, `styles.css`, `app.js`: browser interface and local state.
- `src/schedule.js`: pure scheduling logic.
- `tests/schedule.test.mjs`: boundary tests for due and release instants.
- `.kiro/specs/vigil`: requirements, design, and tasks.
- `.kiro/steering`: product, design-system, and tech steering.
- `.kiro/hooks`: workflow hooks for tests and submission checks.

## Scope note
This hackathon MVP demonstrates the release rule and keeper experience in the browser. It does not send real email, execute legal instructions, or custody passwords or money.

<!-- octopus review smoke test -->
