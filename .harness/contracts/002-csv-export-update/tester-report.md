# Tester report: 002 Export a collection to CSV and update it from the edited file

- **Verdict:** PASS WITH NOTES
- **Date:** 2026-12-28
- **Compared with:** 809402d9864ba80b20bf1d202e851da9957a6283, 28 changed files and 5 new ones (without the contract folder)

## Summary

The contract is met, including AC26 as corrected on 2026-12-28, and I found no bugs. An unedited file changes nothing, updates are saved in one write, and nothing was erased or added twice in any scenario I tried. The only thing left is a manual check: opening an exported file in Excel, which is not installed on this computer.

## Checks

| Check | Result |
| --- | --- |
| Build | Pass. No new kinds of warnings. Initial bundle 1.15 MB (limit 1.2 MB). |
| Unit tests | 229 passed, the same as the developer's count. 232 passed with my 3 new tests. |
| Rules tests | Not run: the user's emulators hold port 8080. Not needed, because `firestore.rules` did not change. |
| Page at 1280px and 375px, English and Polish | Looked at the collection page, the import window with a preview, and the new collection form. No sideways scrolling and nothing cut off. |

The app was tested in Chrome with the user's running app and emulators, using new "Agent test" accounts. These accounts and their collections are deleted again.

## Acceptance criteria

"App" means seen in the running app in this test, with the stored documents read from the emulator. "Generated files" means a script outside the repository that ran the real export and import code:

- 40,000 random collections of both types, exported in both languages and compared unedited
- 60,000 random edited files, compared with a second version of the matching rules that I wrote from the contract

There were no differences.

| Criterion | Result | Evidence |
| --- | --- | --- |
| AC1 | met | App: exact content of the file, with empty cells for missing sentences |
| AC2 | met | App: 60 cards, `id,Term,Definition` |
| AC3 | met | App: all cards from the oldest, with a search active, with a learned card hidden, and with 60 cards. Another sort order: `collection.component.spec.ts` |
| AC4 | met | App: only the header, then "There are no flashcards in this file" |
| AC5 | met | App: `Zwierzęta: A/B?` became `Zwierzęta A B.csv`. `///` became `flashcards.csv`, and `...` became `fiszki.csv` in Polish. |
| AC6 | met | App: the stored document and the page were the same before and after |
| AC7 | met | App: both types, all rows unchanged, button disabled |
| AC8 | met | Generated files with all the listed characters, missing fields and repeated cards; `flashcard-export.helper.spec.ts`; app for quotation marks, semicolons, line breaks, HTML and `=` |
| AC9 | met | App: English files in a Polish browser and Polish files in an English one |
| AC10 | met | App: 2 to update with old and new text, 1 unchanged, nothing stored before confirming, exact documents after |
| AC11 | met | App: `word` and `definition`. Spec: all four fields |
| AC12 | met | App: file without ids, and a row with a changed id |
| AC13 | met | App: empty sentence cells and a file without one of the sentence columns kept the text |
| AC14 | met | App: 5 cards, file with 3 of them. The others stayed as they were. |
| AC15 | met | Spec, and generated files with columns in random order |
| AC16 | met | App: 2 updates and 2 new cards in one `commit` request |
| AC17 | met | App: marks, creation dates and the learned count are the same |
| AC18 | met | App: "Row 4: the same id as in row 3", the first row was used |
| AC19 | met | App: row listed, card unchanged |
| AC20 | met | App: shown as a card to add |
| AC21 | met | App: too large a file refused with the message. 1,000 cards got two sentences of 100 letters each; 200 marks kept. |
| AC22 | met | App: two clicks, one write, "Saving…" and a disabled button |
| AC23 | met | App: write answered with 403, message, preview kept, nothing changed. The retry made all the changes once. |
| AC24 | met | App: while the preview was open, another client added, edited, marked and deleted cards. The preview was worked out again, and only the changes shown in it replaced anything. Between reading and writing: `collection-repository.service.spec.ts` |
| AC25 | met | Specs for both types in both forms |
| AC26 | met | App, in both languages: 4 cards, of which 2 the same, gave 3 copies with new ids and "Duplicates skipped: 1". A later import into the copy left the original as it was. |
| AC27 | met | App: no button for a visitor or another signed-in user. The rules refused a write by both and accepted the owner's. |
| AC28 | met | All 11 texts match the contract in both languages (compared by script). App: exported and imported by keyboard only; every list and button can be reached. |

Also tried, all correct: 25 seconds without a connection while saving, then one save after it returned; editing and deleting a card right after an import; importing after going back a page with the window open; and signing out with the window open, where the save is refused with a message.

## Findings

None.

## Tests added

- `create-collection-form.component.spec.ts`: exported cards with the same front and back are copied once and counted as duplicates (AC26 as corrected, which had no test).
- `flashcard-import-form.component.spec.ts`:
  - Only repeated new rows count as duplicates. No component test checked the text "Duplicates skipped" any more.
  - A double click saves updates once. Until now this was tested only for new cards.

## Notes

- **Manual check: Excel.** Open a file exported in Polish and one exported in English. Expect separate columns and correct Polish letters. Excel uses the separator of the Windows region, so on a computer set to Polish (`;`), the English file with commas may open in one column. This follows from the contract. Save the edited file as "CSV UTF-8", because the plain "CSV" format is refused with the existing message.
- When a row with a known id has too many values, it is listed as an error, but its card can still be updated by another row without an id and with the same front and back. After a missing value or a repeated id this does not happen. The preview shows the update, so I don't count it as a problem.
- As noted in contract 001, the import window stays open after going back a page or signing out. This is older behavior.
