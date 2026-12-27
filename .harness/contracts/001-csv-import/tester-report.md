# Tester report: 001 Import flashcards from a CSV file

- **Verdict:** PASS
- **Date:** 2026-12-27, re-test after the fixes for F1 and F2
- **Compared with:** 81dad31750440a7f154f1d759da1e35c8b0237a6, 26 changed files and 17 new ones (without the contract folder)

## Summary

The contract is met. Both findings of the first test are resolved, and the fixes broke nothing else that I could find. I tried the import again in the running app, for both flashcard types and for existing and new collections, and no cards or marks were lost or added twice.

Since the first test, the app's code changed only in `csv.helper.ts`, `flashcard-import.helper.ts` and `flashcard-import.type.ts`.

| Earlier finding | Now |
| --- | --- |
| F1 (medium): unclosed quotation mark in the first row reported as missing columns | Resolved. The message names row 1, in both forms and both languages. 600 generated headers, with the quotation mark in every position and with each separator, all gave the right message. |
| F2 (low): editing an imported card joins its words | Resolved. "dzień⏎dobry" becomes "dzień dobry" in the preview, in storage and in the edit form. Typing in the field and saving keeps the space. Line breaks in `definition` and the sentences are kept. |

## Checks

| Check | Result |
| --- | --- |
| Build | Pass. No new kinds of warnings. Initial bundle 1.14 MB. |
| Unit tests | 177 passed, the same as the developer's count. See the first note about Chrome. |
| Rules tests | Not run: the user's emulators hold port 8080. Not needed, because `firestore.rules` did not change. |
| Page at 1280px and 375px, English and Polish | Looked at both forms in all four combinations. No problems. |

The app was tested in Chrome with the user's running emulators, using new "Agent test" accounts. These accounts and their collections are deleted again.

## Acceptance criteria

"App" means seen in the running app in this test, with the stored documents read from the emulator.

| Criterion | Result | Evidence |
| --- | --- | --- |
| AC1 | met | App: 2 cards, preview of 3, still 2 stored, then 5 and the window closed |
| AC2 | met | App: `translation` with cards, empty `definition` and empty `translation` |
| AC3 | met | App: both types, created in the chosen group. The `translation` collection was opened with its cards. |
| AC4 | met | App: no file, and a file chosen then removed. Both gave an empty collection in the group. |
| AC5 | met | App: Escape in the import window, close button in the new collection form. Nothing stored. |
| AC6 | met | `flashcard-import.helper.spec.ts`; app: Polish, mixed and reordered names |
| AC7 | met | App: imported without sentences, studied and edited. The sentences are stored as empty text. |
| AC8 | met | App: `sentance` and `notes` named as ignored |
| AC9 | met | `flashcard-import.helper.spec.ts` for all combinations; app: three separators, Windows line endings, byte order mark, Polish and Japanese letters |
| AC10 | met | App: exact text stored for both types. `parseCsv` read 60,000 random files correctly, each with and without an unclosed quotation mark. |
| AC11 | met | Spec for both types; app for `translation` |
| AC12 | met | App and spec |
| AC13 | met | App and spec, also for rows that differ only in a replaced line break |
| AC14 | met | App: message shown, button disabled |
| AC15 | met | App: every message, each followed by a correct file that showed its preview. F1 is resolved. |
| AC16 | met | App, both ways round |
| AC17 | met | App: button disabled until the file is replaced. Pressing Enter in the name field does not create the collection either. Removed file: `create-collection-form.component.spec.ts` |
| AC18 | met | App: 1,000 cards with two sentences of 102 characters saved. An import over the limit was refused and nothing stored. |
| AC19 | met | One `updateDoc` or `setDoc` in `collection-repository.service.ts`. App: a second tab saw 1,000 cards arrive as one change. |
| AC20 | met | App: double click in both forms. "Saving…" and a disabled button while offline. |
| AC21 | met | App: cards and marks unchanged. A card and a mark stored elsewhere while the preview was open were kept. |
| AC22 | met | App: file order kept after A–Z and back. Cards flipped, edited, marked, found and deleted. |
| AC23 | met | App: write refused by the rules, message, preview kept, then added once |
| AC24 | met | App: the group was renamed elsewhere. A retry with another group left one collection. |
| AC25 | met | App: no button for a visitor or another signed-in user. The rules refused a write by a visitor and by a user who was not the owner. |
| AC26 | met | All 26 texts match the contract in both languages (compared by script). App: no sideways scrolling. Keyboard: order of the controls and Enter to save in both forms. Choosing the type and opening the file dialog with Enter and Space tried in the new collection form; the import window has the same file field. |

Also tried: an older document without a description and optional fields, saving after the connection returned, leaving the page with the window open, and signing out with the window open. All behaved correctly.

## Findings

None.

## Tests added

None. The developer's 8 new tests cover both fixes.

## Notes

- No manual checks are left.
- In 1 of 5 runs of the unit tests, Chrome disconnected 30 seconds after all 177 tests had passed. The check script still reported a pass. The developer saw this once too. I did not find the cause, or whether it is older than this feature.
- The import window stays open when the user goes back a page or signs out. "New flashcard" also stays open after going back, so this is older behavior. Importing after going back still saves correctly, and after signing out the save is refused with a message.
- The old test `CreateCollectionFormComponent renders` was replaced by tests that use the same form, so nothing is lost. The developer's report does not mention it.
