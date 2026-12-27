# Roadmap

Goals the user has stated: extend the app's functionality and refresh its look.

## Requested features

Agree the scope with the user before starting one, as a contract: see [workflow.md](workflow.md).

- **Import a collection from a file, such as CSV.** It must support both creating a new collection and adding to an existing one, with a preview before saving. To settle: column layout for each card type, and duplicates. Save all cards in one write, and check the 1 MiB document limit first.
- **Search across everyone's collections.** Needs a public/private setting in the edit form first; only public collections appear in results. Firestore cannot search text inside the embedded cards, so this also needs a separate index and probably a backend.

## Open question

- **Flashcard storage:** keep cards embedded, or move them to a subcollection? Moving helps with search, large imports and per-card progress, but needs a data migration.

## Decisions

- 2026-12-24: use the Firebase emulator for local development.
- 2026-12-24: search should cover everyone's collections, not only the user's own.
- 2026-12-24: no logging for now.
- 2026-12-24: anyone with the link can open any collection. Private means only that it is left out of search. Existing collections stay private; owners will be able to change this when editing a collection.
- 2026-12-24: CSV import can create a collection or add to an existing one.
- 2026-12-24: the user published the corrected `firestore.rules` to production.
- 2026-12-24: upgraded from Angular 16 to 22, keeping NgModules, zone.js and Karma.
- 2026-12-27: the new look in [design.md](design.md) is approved, with a star as the mark for learned flashcards.
