# TwinkleCards: agent guide

Flashcard web app: Angular 22 (NgModules, zone.js) and Firebase (Google Auth, Firestore), with no backend. Users sort collections into groups; each collection holds flashcards of one type.

## Read when relevant

| File | Read it before |
| --- | --- |
| [architecture.md](architecture.md) | touching data, services, routing or Firebase |
| [conventions.md](conventions.md) | writing components, styles or user-facing text |
| [design.md](design.md) | changing anything the user sees |
| [known-issues.md](known-issues.md) | fixing bugs or changing the Firebase setup |
| [roadmap.md](roadmap.md) | planning a feature, upgrade or backend work |
| [workflow.md](workflow.md) | working on a feature contract (`/new-contract`, `/develop`, `/test-feature`) |

## Commands

Setup and deployment are described in the [project README](../README.md).

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Local Firebase emulators (start first) | `npm run emulators` |
| Dev server (port 4200) | `npm start` |
| Production build and tests, in parallel | `node .harness/scripts/check.mjs` |
| Only one of them | `node .harness/scripts/check.mjs build` (or `test`) |
| Firestore rules tests (stop the emulators first) | `npm run test:rules` |

Unit tests need Chrome. The emulators need Java 25 or later. There is no linter or formatter.

## Rules

1. **Keep development on the emulators.** Development builds use the `demo-twinklecards` project, which exists only locally. Production builds use real user data, so do not sign in or save anything with one unless the user asks.
2. Never deploy the app or the rules (`npm run deploy`, `npm run deploy:preview`, `firebase deploy`) unless the user asks.
3. When you change `firestore.rules`, add cases to `.harness/scripts/rules-test.mjs` and run them.
4. Stored documents have no version or migration. Before changing their shape, agree with the user how existing data will be handled, and keep old documents readable.
5. Handle both flashcard types, `definition` and `translation`, in every flashcard feature.
6. Add every user-facing string in both English and Polish.
7. Before calling work done, run the check script and report its actual result. For UI changes, also look at the page at desktop width and below 600px.
8. When a change makes a file in this folder wrong, update that file in the same change.
