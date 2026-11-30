# Vigil requirements

## Problem
People store account instructions, final messages, and small digital assets in places nobody can reach if they disappear, lose capacity, or die. Existing dead-man's-switch tools often feel morbid, enterprise-only, or too complex for a family member to use under stress.

## Users
- Primary user: a student or young professional who wants a calm way to prepare instructions for trusted people.
- Keeper: a trusted recipient who should only see a bequest after the release rule is met.

## Core requirements
1. A user can create sealed bequests for named keepers.
2. A user sets a check-in interval.
3. A check-in resets the countdown.
4. Missing a check-in starts a grace period instead of releasing immediately.
5. Crossing the grace period releases bequests to keeper view.
6. Judges can simulate time without waiting for real days.
7. The app works without a paid backend for the hackathon demo and persists locally.
8. Backup export and import protect demo data from browser storage loss.

## Non-goals for the hackathon MVP
- Real email delivery.
- Legal will execution.
- Custody of passwords or money.
- Production-grade encryption claims.

## Acceptance criteria
- Scheduling boundaries are covered by automated tests.
- A judge can create a bequest, simulate silence, watch grace begin, simulate release, and open the bequest in keeper view.
- The interface explains the state without requiring instructions from the presenter.
