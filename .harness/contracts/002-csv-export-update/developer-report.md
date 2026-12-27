# Developer report: 002 Export a collection to CSV and update it from the edited file

- **Status:** implemented
- **Date:** 2026-12-28
- **Base commit:** 809402d9864ba80b20bf1d202e851da9957a6283
- **Files already changed before this work:** `.harness/roadmap.md` (modified), `.harness/contracts/002-csv-export-update/` (new, with `contract.md`)

## Summary

The owner of a collection has an "Export CSV" button next to "Import CSV". It downloads all the flashcards at once, with their ids. When the edited file is chosen in the import window, the preview shows how many cards will be added, updated or left unchanged, and the old and new text of every changed field. After confirming, the updates and new cards are saved together in one write. Updated cards keep their id, creation date and learned mark, and nothing is ever erased or deleted. Both flashcard types and both languages are covered. The new collection form still only adds cards.

## Requirements

| Requirement | Implemented in | Tests |
| --- | --- | --- |
| R1 | `flashcard-export.helper.ts`, `download.helper.ts`, button in `collection.component` | `flashcard-export.helper.spec.ts`, `collection.component.spec.ts` ("exporting") |
| R2 | `writeCsv` in `csv.helper.ts`, `cleanText` in `flashcard-import.helper.ts` | `flashcard-export.helper.spec.ts` (22 difficult texts, both types, both languages), `csv.helper.spec.ts` |
| R3, R4, R5 | `readFlashcards` and `compareWithFlashcards` in `flashcard-import.helper.ts` | `flashcard-import.helper.spec.ts` |
| R6 | `flashcard-import-field` component | `flashcard-import-form.component.spec.ts` |
| R7 | `applyUpdates` in `flashcard.helper.ts` | `collection-repository.service.spec.ts` ("updating from a file") |
| R8 | `CollectionRepositoryService.updateFlashcards`, `FlashcardImportService` | repository, service and form specs |
| R9 | `FlashcardImportService.canUpdate` | `flashcard-import.service.spec.ts`, `create-collection-form.component.spec.ts` |
| R10 | `@if (isUserOwner)` in `collection.component.html`; rules unchanged | `collection.component.spec.ts` |

## Decisions

- **Updates are saved in a transaction.** It reads the collection from the server, changes only the fields shown in the preview, and writes once. Rewriting the array from the page's own copy, as editing by hand does, would be simpler but could undo a change made in another tab (AC24). An import that only adds cards still uses `arrayUnion`, as before.
- **The transaction is started again while there is no connection.** Firestore holds other writes back when the device is offline, but a transaction fails after a few seconds. Contract 001 says that saving waits, so the window keeps showing "Saving…". It also waits for earlier unsaved edits from the same page, which would otherwise overwrite the import.
- **One set of rules cleans both the file and the stored text.** This is what makes an unedited file change nothing. Duplicates are now also compared after this cleaning, so an old card with a line break in its word matches its row.
- **The preview does not change while saving.** The saved cards can reach the page a moment before the save ends, and "There is nothing new to import" would flash.
- **`getFlashcardsToImport` is now `getFlashcardsToAdd`**, because its text changed to "To add".

## Assumptions

- **Two cards with the same front and back become one in a new collection.** AC26 says that all cards are copied, but the matching rules skip repeated rows. I followed the rules. The preview counts the skipped row as a duplicate.
- **When the first of two rows with the same id has an error itself, the second one is not used either.** Both are listed and the card stays unchanged.
- **Repeated ids are an error also when no card has that id**, for example when every new row has the id `new`. New rows should have an empty id.
- **A card whose word or term is only spaces** can be exported and imported without an error, although the value counts as empty (AC7 before AC19).
- If a card is deleted in another tab at the very moment of saving, its update is left out. Before that moment, the preview shows it as a card to add.
- For a file without ids and several cards with the same front and back, the order of the rows decides which card gets which sentence. This follows "the oldest one is used", but it is an exception to AC15.
- "Before" shows the old text after cleaning, so without spaces around it.
- In file names, a space replaces each forbidden character, and dots at the start and end are removed. `A/B: test?` becomes `A B test.csv`.
- A collection that is already over the size limit refuses any update, also one that makes it smaller.

## Checks

| Check | Result |
| --- | --- |
| Build | Pass. The initial bundle grew from 1.14 to 1.15 MB (limit 1.2 MB). No new kinds of warnings. |
| Unit tests | 229 passed, 177 before this feature |
| Rules tests | Not needed: `firestore.rules` did not change |
| Page at 1280px and 375px, English and Polish | Looked at in Chrome with your running app. Collection page, preview and new collection form at both widths in both languages. No sideways scrolling. |

Also tried in the running app, reading the stored documents from the emulator: difficult texts in both types, an empty collection, a double click, a refused save and a retry, a second device that adds, edits and marks cards while this one is offline, 1,000 cards with two new sentences each (one write, 0.2 s), a visitor, another signed-in user, a copy in a new collection, and exporting and importing by keyboard only. The "Agent test" accounts and their collections are deleted again.

I broke 13 parts of the new code on purpose, one at a time. The tests noticed 11 of them. One change did not compile, and one was missed: waiting for earlier edits. I corrected that test, and it now notices the change.

Existing tests changed because of the contract:

- `flashcard-import-form.component.spec.ts` and `flashcard-import.service.spec.ts`: rows that are already in the collection count as unchanged instead of duplicates.
- `flashcard-import.helper.spec.ts`: the `read` helper now also compares with an empty collection, because repeated rows and missing values are found there. The tests that use it are the same.
- Specs that use the count of new cards: the new name `getFlashcardsToAdd`.

## How to check it by hand

1. Open a collection of the word and translation type with a few cards, some without sentences. Choose "Export CSV". Expect a file named after the collection.
2. Choose "Import CSV" and the same file. Expect "There is nothing new to import from this file", the number of unchanged cards, and a disabled button.
3. In the file, add a sentence to one card, correct the word of another, delete the row of a third, and add a row with an empty id. Import it. Expect 1 to add and 2 to update, with the old and new texts. Choose "Import". Expect the changes on the page, and the third card still there.
4. Mark a card as learned, change its sentence through a file, and expect it to stay learned.
5. Delete the `id` column, change a sentence and import the file. Expect the same card to be updated.
6. Clear the cell of a sentence that a card has. Expect the card to count as unchanged.
7. Copy a row, so that its id appears twice. Expect an error with both row numbers.
8. Open the exported file in Excel. Expect separate columns and correct Polish letters. I could not try this.
9. Open the collection in a private window without signing in. Expect no "Export CSV" button.

## Harness updates

- `architecture.md`: how updates are saved, exporting, and where the matching rules are.
- `conventions.md`: the `FakeFirestoreServer` test helper.
- `known-issues.md`: bundle size, and that losing changes in two tabs concerns only editing by hand.
- `roadmap.md`: the feature moved from the requests to the decisions.

## Follow-ups

- The initial bundle is 50 kB below the limit at which the build fails.
- Editing a card by hand still rewrites the whole array and can undo a change from another tab. `updateFlashcards` could be used there too.

## Revisions

None.
