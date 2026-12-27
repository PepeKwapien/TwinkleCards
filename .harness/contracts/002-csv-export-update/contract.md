---
id: "002"
title: Export a collection to CSV and update it from the edited file
status: done
created: 2026-12-28
---

# Export a collection to CSV and update it from the edited file

## Goal

A collection owner can download a collection as a CSV file, have it filled in elsewhere, and import it back to update the same flashcards. The main use is an LLM adding example sentences to hundreds of cards at once. A preview shows every kind of change before anything is saved, because the edited file may contain mistakes.

This continues [contract 001](../001-csv-import/contract.md). Its rules still apply, except where [Changes to contract 001](#changes-to-contract-001) says otherwise.

## Scope

**In scope**

- Exporting all flashcards of a collection to a CSV file
- Updating existing flashcards from a CSV file, in the import window that already exists
- Adding new flashcards from the same file, as today
- Both flashcard types, `definition` and `translation`

**Out of scope**

- Deleting flashcards through a file
- Erasing a sentence through a file
- A ready prompt for an LLM, copying the CSV text, or calling an LLM from the app
- Exporting only some cards, for example those without sentences
- Exporting by visitors and by users who are not the owner
- Exporting or importing learned marks, creation dates, and the collection's name or description
- Exporting several collections at once, and formats other than CSV
- Accepting or rejecting single changes in the preview, and undoing an import

## Requirements

- **R1.** The collection owner can download the open collection as a CSV file with all its flashcards.
- **R2.** The exported file can be imported back without any loss: an unedited file changes nothing.
- **R3.** Importing into an existing collection updates the flashcards that match a row in the file. See [Matching](#matching).
- **R4.** Text that differs in the file replaces the text of the card. An empty cell or a missing column never erases anything.
- **R5.** Cards that are missing from the file stay unchanged.
- **R6.** Before saving, the preview shows how many cards will be updated, and the old and new text of each changed field.
- **R7.** An updated card keeps its id, creation date and learned mark.
- **R8.** Updates and new cards from one file are saved together: all of them or none, and only once.
- **R9.** Files without an `id` column can still be imported, into an existing or a new collection.
- **R10.** Only the collection owner can export and update.

## Acceptance criteria

**Exporting**

- **AC1** (R1). Given a `translation` collection with 3 cards, one of them without sentences, when the owner chooses "Export CSV", then a file is downloaded with a header and 3 rows. The columns are `id`, word, example sentence, translation and translated sentence. The missing sentences are empty cells.
- **AC2** (R1). The same works for a `definition` collection, with the columns `id`, term and definition.
- **AC3** (R1). The file contains all cards, from the oldest to the newest, also when a search is active, another sort order is chosen, learned cards are hidden, or more than 52 cards exist.
- **AC4** (R1). An empty collection gives a file with only the header. Importing it unedited shows the existing message "There are no flashcards in this file".
- **AC5** (R1). The file is named after the collection. A name with characters that file names cannot contain, such as `A/B: test?`, still gives a usable `.csv` file.
- **AC6** (R1). Exporting stores nothing and does not change the page.

**Importing an unedited file**

- **AC7** (R2). Given a collection of either type with at least one card, when its exported file is chosen in the import window without editing, then the preview says that there is nothing new to import, all rows count as unchanged, and the import button is disabled.
- **AC8** (R2). AC7 also holds for cards that contain commas, semicolons, tabs, quotation marks (also as the first character), line breaks, spaces at the start or end, Polish and Japanese letters, HTML, or text starting with `=`, `+`, `-` or `@`. It holds for cards created without the optional sentence fields, and for two cards with the same front and back.
- **AC9** (R2). AC7 holds for files exported in English and in Polish, whatever the language of the app during the import.

**Updating**

- **AC10** (R3, R4, R6). Given an exported `translation` file in which sentences were added to 2 of 3 cards, when the owner chooses it, then the preview shows 2 to update with the old and new text, and 1 unchanged. Nothing is stored yet. After confirming, the window closes and the 2 cards have their sentences.
- **AC11** (R3, R4). Given an exported file with a corrected `word`, `translation`, `term` or `definition` and an unchanged id, the same card gets the new text and no card is added.
- **AC12** (R3). Given an exported `translation` file from which the `id` column was removed, or in which an id was changed, a row with the same word and translation as a card still updates the sentences of that card.
- **AC13** (R4). Given a card with a sentence, a row with an empty sentence cell, or a file without the sentence columns, keeps the sentence. The row counts as unchanged if nothing else differs.
- **AC14** (R5). Given a collection with 5 cards and a file with 2 of them, confirming changes at most those 2. The other 3 stay as they were.
- **AC15** (R3). The result is the same when the rows or columns of the file are in another order.
- **AC16** (R3, R8). Given a file with 1 changed card and 1 new row without an id, the preview shows 1 to update and 1 to add. Confirming does both in a single write.
- **AC17** (R7). Given a learned card, after updating it, it is still learned and keeps its place under "Oldest first". The number of learned cards is the same.

**Problems in the file**

- **AC18** (R3). Given two rows with the same id, the first is used and the second is listed as an error with its row number.
- **AC19** (R4). A row with a known id but without a required value is listed as an error, as today, and its card stays unchanged.
- **AC20** (R3). Given a row whose id is not in the collection, and whose front and back match no card, it is shown as a card to add.
- **AC21** (R8). Given updates that would take the collection over the size limit, a message says so and nothing is stored. Adding two sentences of about 100 characters to each of 1,000 existing cards succeeds.

**Saving**

- **AC22** (R8). Double-clicking the import button saves once. The button is disabled while saving.
- **AC23** (R8). Given a write that fails, the message appears, the preview stays, no card has changed, and trying again makes all the changes once.
- **AC24** (R5, R8). A card that was added, edited or marked as learned in another tab while the preview was open keeps that change, except for fields that the preview shows as changed by the file.

**Without ids, new collections, access and languages**

- **AC25** (R9). A file without an `id` column adds new cards as it does today, to an existing collection and in the new collection form, for both types.
- **AC26** (R9). Given an exported file chosen in the new collection form, the new collection gets copies of the cards with ids of their own. Cards with the same front and back are copied once, and the preview counts the others as duplicates. Importing into one collection later does not change the other.
- **AC27** (R10). A visitor and a signed-in user who is not the owner do not see the export button. The existing security rules refuse an update by them.
- **AC28** (R1, R6). Every new text appears in English and Polish. The export button and the preview of updates are usable by keyboard, and at 1280px and 375px wide.

## Rules and edge cases

### The exported file

- The column names are those of the flashcard form, in the language of the app, with `id` first. All of them are accepted by the import in both languages.
- UTF-8 with a byte order mark, so that Excel shows Polish letters. Values are separated by commas in English and by semicolons in Polish, which is what Excel expects in each language.
- Values are written exactly as stored. Text starting with `=` is not changed, because that would break R2.
- The file is named `<collection name>.csv`. If no usable characters are left, the name is the fallback from [Interface](#interface).

### Matching

`id` is compared without regard to the capitalization of the column name. The ids themselves must be identical.

1. Rows with an id that is in the collection are matched to that card first.
2. Every other row is matched to a card with the same front and back that no other row has matched. If there are several, the oldest one is used.
3. A row that matches no card is a new card with a new id. This includes a card that was deleted after the export.
4. Such a row is a duplicate instead, and skipped, when its front and back are the same as in a card of the collection after the update, or in an earlier new row.

Front and back mean `term` and `definition`, or `word` and `translation`, as in contract 001. A `definition` card has nothing else, so it can be updated only by its id.

### Comparing and updating

- Each row is exactly one of: to add, to update, unchanged, duplicate, error.
- Stored text is compared after the same cleaning as text from the file: spaces around it are removed, and line breaks become spaces in one-line fields. A difference that cleaning removes is not a change.
- Only the fields that differ are changed. The others stay exactly as stored.
- An update may give a card the same front and back as another card, as editing by hand can.
- The required columns stay required, also in a file with ids.

### Other

- The size limit is still 900,000 bytes, for the collection as it will be after the import.
- The list of updates shows at most 50 cards, then says how many more there are. The count covers the whole file.
- When the collection changes while the preview is open, the preview is worked out again.
- In the new collection form, ids are not used and `id` is named among the ignored columns.

### Changes to contract 001

- A row that has the same front and back as an existing card and different sentences now updates the card. It used to be skipped as a duplicate.
- A row that matches an existing card and changes nothing is counted as unchanged. "Duplicates skipped" now counts only the duplicates described in [Matching](#matching).
- An import can now change existing cards, but only as described here.
- In an existing collection, `id` is no longer an ignored column.

## Interface

- **Collection page:** an "Export CSV" button next to "Import CSV", for the owner only. It downloads the file at once, without a window.
- **Import window:** a hint about updating below the expected columns. The preview gets the count and the list of updates, and the count of unchanged rows. Each update shows the word or term of the card, and the name, old text and new text of every changed field.
- **New collection form:** no hint and no updates, because there are no cards yet.
- **States:** as in contract 001. Counts of zero are not shown. With nothing to add or update, the existing message "There is nothing new to import from this file" appears.

Existing texts are reused where they fit, such as the names of the fields, "Import", "Saving…" and the message for a failed save.

| Text | English | Polish |
| --- | --- | --- |
| Button on the collection page | Export CSV | Eksportuj CSV |
| File name when the collection's name cannot be used | flashcards | fiszki |
| Hint in the import window | To change existing flashcards, export the collection, edit the file and import it here. Keep the id column. Empty cells and missing rows change nothing. | Aby zmienić istniejące fiszki, wyeksportuj kolekcję, edytuj plik i zaimportuj go tutaj. Zachowaj kolumnę id. Puste komórki i brakujące wiersze niczego nie zmieniają. |
| Count of new cards (replaces "To import: {n}") | To add: {n} | Do dodania: {n} |
| Count of updates | To update: {n} | Do zaktualizowania: {n} |
| Count of unchanged rows | Unchanged: {n} | Bez zmian: {n} |
| Old text of a field | Before | Było |
| New text of a field | After | Będzie |
| Old text when the field was empty | empty | puste |
| Row error: repeated id | Row {n}: the same id as in row {m} | Wiersz {n}: to samo id co w wierszu {m} |
| Collection too large, when the file updates cards | The collection would be too large with these changes. Import fewer changes at once or shorten the texts. | Z tymi zmianami kolekcja byłaby za duża. Zaimportuj mniej zmian naraz lub skróć teksty. |

## Data

- **Stored documents:** No change. Updated cards keep the same fields, and existing documents are not migrated. The ids in the file are the ones cards already have.
- **Security rules:** No change. The owner may already update a collection, and others may not.

## Preferences

Decided by the user on 2026-12-28:

- Rows are matched by id, then by front and back.
- The file replaces text but never erases it.
- Cards missing from the file are kept, without a count or a warning.
- The first version has only the basic export for the owner: no LLM prompt, no partial export, no export for visitors.

Everything else here was proposed while writing the contract. Running `/develop 002` approves it.

## Open questions

None.

## Changes

- 2026-12-28: In a new collection, cards with the same front and back are copied once (AC26). The criterion said that all cards are copied, which contradicted the duplicate rule in Matching. Agreed with the user after the developer reported it.
