# Developer report: 001 Import flashcards from a CSV file

- **Status:** implemented
- **Date:** 2026-12-27
- **Base commit:** 81dad31750440a7f154f1d759da1e35c8b0237a6
- **Files already changed before this work:** `.harness/roadmap.md` (modified), `.harness/contracts/` (new, with `contract.md`)

## Summary

The owner of a collection has an "Import CSV" button next to "New flashcard". It opens a window that names the expected columns, takes a file and shows what will be added, what is skipped and why. The form for a new collection has the same file field as an optional step, and then creates the collection together with its cards. Nothing is stored before the user confirms, and an import is one write. After a failed save the preview stays, and trying again adds the cards once. Both flashcard types and both languages are covered.

## Requirements

| Requirement | Implemented in | Tests |
| --- | --- | --- |
| R1, R13 | `flashcard-import-form` component, button in `collection.component.html` | `flashcard-import-form.component.spec.ts`, `collection.component.spec.ts` ("importing") |
| R2 | `create-collection-form` component, `CollectionFormService.createCollection` | `create-collection-form.component.spec.ts`, `collection-form.service.spec.ts` |
| R3, R6, R7 | `flashcard-import.helper.ts` | `flashcard-import.helper.spec.ts` |
| R4 | `csv.helper.ts` | `csv.helper.spec.ts`, `flashcard-import.helper.spec.ts` |
| R5 | `flashcard-import-field` component | both form specs |
| R8 | `FlashcardImportService`, `flashcard-import.helper.ts` | `flashcard-import.service.spec.ts`, form specs |
| R9 | `FlashcardImportService`, `document-size.helper.ts` | `flashcard-import.service.spec.ts`, `document-size.helper.spec.ts` |
| R10 | `CollectionRepositoryService.createFlashcards` and `createCollection`, `FlashcardImportService.save` | repository, service and form specs |
| R11 | `FlashcardImportService._createFlashcards` (creation dates) | `flashcard-import.service.spec.ts` |
| R12 | `FlashcardImportService.save`, `CollectionFormService`, `UserRepositoryService.createCollectionReference` | service, form and repository specs |

## Decisions

- **Own CSV reader instead of a library.** It is about 70 lines and adds no dependency. The cost is that we maintain it.
- **Adding to a collection uses `arrayUnion`.** It is one write, keeps cards added in another tab, and waits when the device is offline. A transaction would fail offline. The cards keep their ids and dates when saving again, so a repeated write adds nothing twice.
- **Creation dates are one millisecond apart.** The app orders cards only by date, so equal dates would lose the file's order after sorting A–Z and back. If an existing card has a later date than now, for example from a device with a wrong clock, the imported cards are dated after it.
- **A retry for a new collection reuses the saved collection.** The collection and its group are still two writes. If the second one fails, the next attempt overwrites the same document, so a corrected name or group is used as well. I rejected writing both at once because it would cut across the two repositories.
- **`createCollectionReference` changed.** It no longer edits the groups in memory before saving, which would have added a second reference on a retry. It now reports an error when the group does not exist. Before, the collection was saved but nobody could find it.
- **Line breaks are replaced when the file is read, not when the form opens.** `word`, `translation` and `term` have one-line fields in the flashcard form, and the browser removes line breaks from those. `definition` and the sentences have multi-line fields and keep them. The preview therefore shows exactly what will be stored. Each column in `flashcard-import.helper.ts` says whether it has one line, so changing a field in the form to a multi-line one also means changing it there.
- **The preview follows the collection.** If a card from the file is added in another tab, it becomes a duplicate in the open preview.

## Assumptions

- **Any repeated column is refused**, also an unknown one such as `notes` twice, and one field named in both languages (`word` and `słowo`).
- **A file with nothing new to import also blocks "Create"** in the new collection form, until it is replaced or removed.
- Counts of duplicates, errors and ignored columns appear only when they are above zero. With nothing to import, the message replaces "To import: 0".
- Row errors use the column name from the file. Missing columns use the names from the flashcard form, in the app's language.
- 5 MB means 5 × 1024 × 1024 bytes.
- Without a file, a failed creation still shows no message, as today, because the agreed text is about flashcards. The "Create" button is now disabled and says "Saving…" while saving, with or without a file.
- Spaces around existing cards are ignored when looking for duplicates.
- Several line breaks in a row, and the spaces around them, become one space. Rows that are the same after this are duplicates.
- Cards imported while trying out the earlier version keep their line breaks. Importing the same file again adds them as new cards. Nothing was released, so there is no code for this.
- Size follows Google's published rules. The emulator counts 32 bytes less per card, so it accepts somewhat more than the app does.
- A column without a name between others is listed as `""` among the ignored ones.

## Checks

| Check | Result |
| --- | --- |
| Build | Pass. The initial bundle grew from 1.12 to 1.14 MB (limit 1.2 MB). The new stylesheet adds two more of the known Sass `@import` warnings, because the conventions require `@import`. No new kinds of warnings. |
| Unit tests | 177 passed, 68 before this feature. In one of the first runs, Chrome disconnected after all tests had passed. It has not happened since. |
| Rules tests | 18 of 18 passed in the first run. Not required, because the rules did not change, but they confirm AC25. |
| Page at 1280px and 375px, English and Polish | Looked at in Chrome with temporary emulators. 1280px: both languages. 375px: the import window in English, the new collection form in Polish. Not repeated after the fixes, because they change no template, style or text. |

Also tried in the running app: keyboard only, double click, a second tab, a visitor, a refused save and a retry, a deleted group, offline saving, 4,000 cards in one import (1.3 s), and editing, marking, searching, studying and deleting imported cards.

One existing test changed: `CollectionFormService creates the collection and its reference in the group` now expects the two new arguments of `createCollection`.

## How to check it by hand

1. Save this as `animals.csv`:

   ```
   word;sentence;translation;notes
   kot;"To jest ""kot""; mały.";cat;x
   pies;;dog;
   żółw;;;
   kot;;cat;
   ```

2. On the home page choose "New collection", enter a name, choose the word and translation type, then the file. Expect 2 to import, 1 duplicate, 1 row with an error (row 4) and `notes` ignored.
3. Choose "Create" and open the collection. Expect "kot" and "pies", in this order.
4. Choose "Import CSV" and the same file. Expect "There is nothing new to import from this file" and a disabled button.
5. Choose a file with the columns `term,definition`. Expect a message naming the missing columns.
6. Choose a file with a line break in a word. Expect "dzień dobry" in one line, in the preview and in the edit form:

   ```
   word,translation
   "dzień
   dobry",good morning
   ```

7. Choose this file. Expect "The quotation mark opened in row 1 is never closed".

   ```
   word,"translation
   kot,cat
   ```

8. Open the collection in a private window without signing in. Expect no "Import CSV" button.

## Harness updates

- `architecture.md`: the import service, card order, the size limit and the retry for new collections.
- `known-issues.md`: bundle size, and failed saves now have a message when importing.
- `conventions.md`: the `chooseFile()` test helper.
- `roadmap.md`: import removed from the requested features, and the column names and duplicate rule added to the decisions.

## Follow-ups

- If adding a new collection to its group fails and the user closes the form instead of trying again, the collection stays stored but is not listed anywhere. This could already happen before.
- Opening the new collection form does not move the keyboard focus into it, so keyboard users first tab through the page behind it. The import window does move the focus.
- With the emulators, the page can stay on the loader when it is reloaded after opening several collections. The original version does the same. Chrome keeps earlier pages and their connections; starting it with `--disable-features=BackForwardCache` avoids this in browser tests.

## Revisions

### 2026-12-27: fixes after testing

- **F1 (medium), unclosed quotation mark in the first row:** fixed. `parseCsv` now also returns the row it could not finish, so the right separator is recognized and the message names row 1. Tested with commas, semicolons, tabs and a quotation mark at the very start of the file.
- **F2 (low), line breaks lost when editing:** fixed as you asked. Line breaks in `word`, `translation` and `term` become a space during the import. AC10 and the rules for reading rows in the contract are updated, with an entry under Changes.
- **Changed files:** `csv.helper.ts`, `flashcard-import.helper.ts`, `flashcard-import.type.ts` and the specs of both helpers. 8 tests added, no existing test changed.
- **Checks run again:** build passed with no new warnings, 177 unit tests passed. With both fixes temporarily undone, 7 of the 8 new tests failed. The eighth, for a quotation mark at the very start, covers a case that already worked. The running app was not opened in this run.
