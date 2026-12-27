---
id: "001"
title: Import flashcards from a CSV file
status: done
created: 2026-12-27
---

# Import flashcards from a CSV file

## Goal

A signed-in user can fill a collection from a CSV file instead of typing cards one by one, either while creating the collection or later. A preview shows what will be added and what will be skipped before anything is saved. This makes collections of hundreds of cards practical.

## Scope

**In scope**

- Importing a CSV file into an existing collection
- Creating a collection already filled from a CSV file
- Both flashcard types, `definition` and `translation`
- A preview with skipped duplicates and rows with errors

**Out of scope**

- Exporting a collection, and updating existing cards from a file. Both are planned as the next contract, which should use the column names defined here.
- Pasting CSV text, dragging a file onto the page, a sample file to download
- Matching columns by hand, and files without a header row
- Editing or deselecting single rows in the preview
- Importing learned marks, card ids or creation dates
- Other formats, such as Excel or Anki files

## Requirements

- **R1.** The collection owner can import a CSV file into the open collection, including an empty one.
- **R2.** The form for a new collection has an optional CSV file. With a file, the collection is created with its cards. Without one, the form works as it does today.
- **R3.** Columns are recognized by the names in the first row, in any order. See [Columns](#columns).
- **R4.** Files separated by commas, semicolons or tabs are read correctly, including quoted text that contains separators, quotation marks or line breaks.
- **R5.** Before saving, a preview shows how many cards will be added, the cards themselves, how many rows are skipped and why. Nothing is stored until the user confirms.
- **R6.** Rows with errors are skipped and listed with their row number and reason. The other rows can still be imported.
- **R7.** Duplicates are skipped and counted. A duplicate has the same front and back as a card in the collection or an earlier row in the file.
- **R8.** When the file as a whole cannot be used, a message says why, saving is not possible, and another file can be chosen.
- **R9.** An import that would make the collection too large is refused before saving.
- **R10.** An import saves all its cards or none, and only once. It does not change existing cards or their learned marks.
- **R11.** Imported cards behave like cards created by hand and keep the order of the file.
- **R12.** When saving fails, a message says so and the user can try again without choosing the file again.
- **R13.** Only the collection owner can import into a collection.

## Acceptance criteria

**Adding cards**

- **AC1** (R1, R5). Given a `translation` collection with 2 cards and a valid file with 3 new rows, when the owner chooses the file, then the preview shows 3 cards to import and the collection still has 2 cards. After confirming, the window closes and the collection has 5.
- **AC2** (R1). The same works for a `definition` collection, and for an empty collection of either type.
- **AC3** (R2). Given a name, type, group and valid file in the new collection form, when the user confirms, then the collection appears in the chosen group and opens with all the cards. This works for both types.
- **AC4** (R2). Given no file, or a file that was chosen and then removed, the form creates an empty collection as it does today.
- **AC5** (R5). Closing the window from the preview stores nothing, both for an existing and a new collection.

**Reading the file**

- **AC6** (R3). Files with English names, with Polish names, with the columns in another order and with different capitalization all give the same cards.
- **AC7** (R3). Given a `translation` file with only `word` and `translation`, the cards are imported without sentences. They can be opened, studied and edited like cards created by hand without sentences.
- **AC8** (R3, R5). Given a file with an unknown column, such as `notes` or a misspelled `sentance`, the preview names it as ignored and the other columns are imported.
- **AC9** (R4). The same cards result from comma, semicolon and tab files, with Windows or Unix line endings, with or without a byte order mark. Polish and Japanese letters are kept.
- **AC10** (R4). A quoted value containing the separator, a doubled quotation mark (`""`) or a line break is imported as one value with that text. In `word`, `translation` and `term`, a space replaces the line break. In `definition` and both sentences, the line break is kept.

**Skipped rows**

- **AC11** (R6). Given 5 rows, of which one has no `word` and one has no `translation`, the preview shows 3 to import and lists both rows with their numbers and the missing column. Confirming adds 3 cards. The same applies to `term` and `definition`.
- **AC12** (R6). A row with more values than the header has columns, for example because of a comma without quotation marks, is listed as an error and not imported with shifted values.
- **AC13** (R7). Given a collection with `zamek` = `castle` and a file with `zamek` = `castle` and `zamek` = `lock`, the preview shows 1 to import and 1 duplicate. A row repeated inside the file is imported once.
- **AC14** (R7, R8). Given a file that was already imported, choosing it again shows that there is nothing new, and the import button is disabled.

**Files that cannot be used**

- **AC15** (R8). Each of these shows its own message from [Interface](#interface) and cannot be saved: a required column is missing, a column appears twice, there are no rows after the header or the file is empty, a quotation mark is never closed, the file is not UTF-8 text, the file is over 5 MB. Choosing a correct file afterwards shows its preview.
- **AC16** (R8). A `definition` file chosen for a `translation` collection names the missing columns, and the other way round.
- **AC17** (R2, R8). In the new collection form, a file that cannot be used blocks creating the collection until it is replaced or removed.
- **AC18** (R9). Given an import that would take the collection over the size limit, a message says so and nothing is written. An import of 1,000 `translation` cards with both sentences, each sentence about 100 characters long, succeeds.

**Saving**

- **AC19** (R10). Importing 1,000 cards is a single write to the collection's document. For a new collection, that write also creates the document.
- **AC20** (R10). Double-clicking the import or create button adds the cards once. The button is disabled while saving.
- **AC21** (R10). Existing cards and learned marks are the same after an import. A card added in another tab while the preview was open is kept.
- **AC22** (R11). With "Oldest first", imported cards come after the existing ones and in file order. This still holds after switching to "A–Z" and back. The cards can be flipped, edited, marked as learned, deleted and found by search.
- **AC23** (R12). Given a write that fails, the message appears, the preview stays, and trying again adds the cards once.
- **AC24** (R2, R12). Given a new collection that was saved but could not be added to its group, trying again does not create a second collection.

**Access and languages**

- **AC25** (R13). A visitor and a signed-in user who is not the owner do not see the import button. The existing security rules refuse such a write.
- **AC26** (R1, R2). Every new text appears in English and Polish. The import window and the new collection form are usable by keyboard, and at 1280px and 375px wide.

## Rules and edge cases

### Columns

Names are compared without regard to capitalization, spaces, underscores and hyphens, so `translatedSentence`, `translated_sentence` and `Translated sentence` are the same. Both languages are accepted whatever the language of the app, also mixed in one file.

| Type          | Field                | English                    | Polish                     | Required |
| ------------- | -------------------- | -------------------------- | -------------------------- | -------- |
| `definition`  | `term`               | term                       | termin                     | yes      |
| `definition`  | `definition`         | definition                 | definicja                  | yes      |
| `translation` | `word`               | word                       | słowo                      | yes      |
| `translation` | `sentence`           | sentence, example sentence | zdanie, przykładowe zdanie | no       |
| `translation` | `translation`        | translation                | tłumaczenie                | yes      |
| `translation` | `translatedSentence` | translated sentence        | przetłumaczone zdanie      | no       |

### Reading rows

- Spaces around a value are removed. A value with only spaces counts as empty.
- Empty rows are ignored and are not errors, but they count in row numbers. The header is row 1, so the numbers match a spreadsheet.
- Missing values at the end of a row count as empty. Extra values are an error only if they are not empty.
- Values are plain text. HTML in a file is shown as text.
- `word`, `translation` and `term` have one-line fields in the flashcard form, so they are stored without line breaks. One space replaces neighboring line breaks together with the spaces around them. Duplicates are compared after this.

### Duplicates

- Front and back mean `term` and `definition`, or `word` and `translation`. Sentences are not compared, so a row that only adds sentences to an existing card is a duplicate and is skipped.
- Capitalization matters: `Polish` and `polish` are different.
- When a row repeats in the file, the first one is kept. A row with an error is reported as an error, not as a duplicate.

### Limits

- A collection may take up to 900,000 bytes after an import. A Firestore document can hold 1,048,576, and the rest is left for learned marks and later edits. That is roughly 4,000 translation cards with short sentences.
- The preview lists at most 50 cards and 50 rows with errors, then says how many more there are. The counts always cover the whole file.

### Other

- In the new collection form, a file can be chosen only after the collection type. Changing the type checks the chosen file again.
- Imported cards are not marked as learned.
- Firestore holds writes back while the device is offline, so saving then waits for the connection. No separate message is needed.

## Interface

- **Collection page:** an "Import CSV" button next to "New flashcard", for the owner only. It opens a window with the expected columns for the collection's type, the file field, and the preview once a file is chosen.
- **New collection form:** an optional file field below the collection type, with the same expected columns and preview. The form keeps its "Create" button.
- **States:** no file, file with a preview, nothing to import, file that cannot be used, saving, failed save.

Existing texts are reused where they fit, such as "Optional" and "Create".

| Text                                  | English                                                                                                    | Polish                                                                                                          |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Button on the collection page         | Import CSV                                                                                                 | Importuj CSV                                                                                                    |
| Window title                          | Import flashcards                                                                                          | Importuj fiszki                                                                                                 |
| File field in the window              | CSV file                                                                                                   | Plik CSV                                                                                                        |
| File field in the new collection form | Flashcards from a CSV file                                                                                 | Fiszki z pliku CSV                                                                                              |
| Choose a file                         | Choose file                                                                                                | Wybierz plik                                                                                                    |
| Remove the chosen file                | Remove file                                                                                                | Usuń plik                                                                                                       |
| File field before a type is chosen    | Choose a collection type first                                                                             | Najpierw wybierz typ kolekcji                                                                                   |
| Expected columns                      | The first row must name the columns, in any order:                                                         | Pierwszy wiersz musi zawierać nazwy kolumn, w dowolnej kolejności:                                              |
| Count of new cards                    | To import: {n}                                                                                             | Do zaimportowania: {n}                                                                                          |
| Count of duplicates                   | Duplicates skipped: {n}                                                                                    | Pominięte duplikaty: {n}                                                                                        |
| Count of rows with errors             | Rows with errors skipped: {n}                                                                              | Pominięte wiersze z błędami: {n}                                                                                |
| Ignored columns                       | Ignored columns: {names}                                                                                   | Pominięte kolumny: {names}                                                                                      |
| Rest of a long list                   | and {n} more                                                                                               | i jeszcze {n}                                                                                                   |
| Row error: missing value              | Row {n}: no value in "{column}"                                                                            | Wiersz {n}: brak wartości w kolumnie „{column}”                                                                 |
| Row error: too many values            | Row {n}: more values than columns. Text that contains the column separator must be in quotation marks ("). | Wiersz {n}: więcej wartości niż kolumn. Tekst zawierający znak oddzielający kolumny musi być w cudzysłowie ("). |
| Confirm                               | Import                                                                                                     | Importuj                                                                                                        |
| While saving                          | Saving…                                                                                                    | Zapisywanie…                                                                                                    |
| Nothing to import                     | There is nothing new to import from this file                                                              | W tym pliku nie ma nic nowego do zaimportowania                                                                 |
| Missing columns                       | Missing columns: {names}. Check the first row of the file.                                                 | Brakujące kolumny: {names}. Sprawdź pierwszy wiersz pliku.                                                      |
| Repeated column                       | This column appears more than once: {name}                                                                 | Ta kolumna występuje więcej niż raz: {name}                                                                     |
| No rows                               | There are no flashcards in this file                                                                       | W tym pliku nie ma fiszek                                                                                       |
| Unclosed quotation mark               | The quotation mark opened in row {n} is never closed                                                       | Cudzysłów otwarty w wierszu {n} nie został zamknięty                                                            |
| Not UTF-8 text                        | This file could not be read. Save it as CSV with UTF-8 encoding and try again.                             | Nie udało się odczytać tego pliku. Zapisz go jako CSV z kodowaniem UTF-8 i spróbuj ponownie.                    |
| File over 5 MB                        | This file is too large. The limit is 5 MB.                                                                 | Ten plik jest za duży. Limit to 5 MB.                                                                           |
| Collection too large                  | These flashcards will not fit in one collection. Split the file between several collections.               | Te fiszki nie zmieszczą się w jednej kolekcji. Podziel plik na kilka kolekcji.                                  |
| Failed save                           | The flashcards could not be saved. Try again.                                                              | Nie udało się zapisać fiszek. Spróbuj ponownie.                                                                 |

## Data

- **Stored documents:** No change. Imported cards have the same fields as cards created by hand, and existing documents are not migrated.
- **Security rules:** No change. The owner may already create and update a collection, and others may not.

## Preferences

None stated.

## Open questions

None.

## Changes

- 2026-12-27: Line breaks in `word`, `translation` and `term` become spaces (AC10, Reading rows). Requested by the user because of finding F2 in the tester report: editing such a card removed the line break and joined the words.
