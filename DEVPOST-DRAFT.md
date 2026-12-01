# Devpost draft: Vigil

## Links
- Demo: https://ini-amin.github.io/vigil-kiroween/
- Repository: https://github.com/Ini-Amin/vigil-kiroween

## Tagline
A calm digital legacy keeper that releases sealed bequests only after silence crosses a grace period.

## Inspiration
Most people have accounts, instructions, and final messages that nobody could reach if they disappeared. Vigil turns that uncomfortable problem into a clear ritual: seal a bequest, check in on schedule, and let trusted keepers receive it only if silence lasts too long.

## What it does
Vigil lets a user create sealed bequests for keepers, choose a check-in interval, and watch a candle countdown communicate the current state. Missing a check-in starts a grace period. Crossing that grace period releases bequests in keeper view. Simulation controls let judges test the full flow in minutes.

## How we built it
The MVP is a dependency-light browser app. Scheduling logic is isolated in a pure module and covered by boundary tests for the exact due and release instants. The interface uses a spectral amber candle as the main status object, so the Costume Contest styling carries functional meaning.

## Kiro usage
Kiro specs define the requirements, design, and task breakdown under `.kiro/specs/vigil`. Steering docs capture product tone, design rules, and technical constraints. Hooks document the test and submission checks. The final write-up should be updated with the exact Kiro surfaces used during implementation before submission.

## Challenges
The hardest part is trust. A release rule must never fire early, and it must still fire when silence is real. Vigil handles that risk with explicit protected, grace, and released states plus tests at the exact boundary instants.

## Accomplishments
- Working bequest creation and keeper view.
- Check-in, grace, release, reset, export, and import flows.
- Automated tests for scheduling boundaries.
- A haunted interface where the candle is the countdown, not decoration.

## What we learned
A spooky interface works best when every visual cue answers a practical question: Am I safe, am I late, or has release happened?

## What is next
Production Vigil would add account authentication, encrypted storage, keeper email delivery, audit logs, and legal review. The hackathon MVP proves the core release experience first.
