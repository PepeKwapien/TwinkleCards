# Roadmap

Goals the user has stated: extend the app's functionality and refresh its look.

## Requested features

Agree the scope with the user before starting one, as a contract: see [workflow.md](workflow.md).

- **Export a collection to CSV, and update its cards from the edited file.** For example, to have an LLM add example sentences to 700 cards at once. Uses the column names from [contract 001](contracts/001-csv-import/contract.md). To settle: how a row is matched to its card, and what happens to cards missing from the file.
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
- 2026-12-27: CSV files name their columns in the first row, in English or Polish. Cards with the same front and back are duplicates; sentences are not compared. See [contract 001](contracts/001-csv-import/contract.md).
- 2026-12-27: the new look in [design.md](design.md) is approved, with a star as the mark for learned flashcards.
