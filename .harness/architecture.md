# Architecture

## Data model (Firestore)

Two top-level collections. Interfaces are in `src/app/models/documents/`.

```
users/{uid}
  displayName, email, photo, firstLogin, lastLogin
  collectionGroups: [ { name, color, collections: [ { id, name } ] } ]

collections/{autoId}
  name, description?, ownerId, isPublic
  type: 'definition' | 'translation'
  flashcards: [ ... ]            embedded, not a subcollection
  markedFlashcards: [ flashcardId ]
```

| Flashcard type | Front | Back |
| --- | --- | --- |
| `definition` | `term` | `definition` |
| `translation` | `word`, `sentence?` | `translation`, `translatedSentence?` |

Both also have `id` (from `uid()`) and `createdAt`.

What follows from this shape:

- **Groups have no id.** They are looked up by name, or by comparing the whole object.
- **A collection's name is stored twice**: in its own document and in the owner's group reference. Creating, renaming and deleting must update both. These are separate writes, not a transaction. `CollectionFormService` keeps the id of a collection that could not be added to its group, so that trying again does not create another one.
- **Editing a flashcard rewrites the whole `flashcards` array** from local state. Creating, deleting, and importing only new cards use `arrayUnion` and `arrayRemove`. An import that updates cards is a transaction (`updateFlashcards`): it changes only the edited fields of what the server has at that moment.
- **Sorting by date is the only record of the cards' order.** Cards from one file get creation dates one millisecond apart.
- **A collection must fit in one Firestore document** (1 MiB), and opening it loads every card. An import may fill it up to 900,000 bytes, updates included, measured by `getStoredSize`.
- **Firestore cannot search text inside the embedded cards.** Current search filters the open collection in memory.
- A collection's type is fixed at creation; `updateCollection` does not write it.
- Marks ("learned" cards) belong to the collection, not to each viewer. Only the owner sees the controls.

## Routes

| Path | Shows | Module |
| --- | --- | --- |
| `/` | Landing page | `AppModule` |
| `/home` | The user's groups and collections | `HomeModule` (lazy) |
| `/:collectionId` | One collection, also used as the share link | `CollectionModule` (lazy) |

`:collectionId` matches any single segment, so declare new top-level routes above it. There are no route guards: `UserLoadingGuardComponent` waits for auth, then redirects between `/` and `/home`.

## Services (`src/app/services/`)

```
component -> form service -> UserIdInterceptorService -> repositories -> Firestore
```

The interceptor step applies only where the user's id is needed. Flashcard services, and some components, call `CollectionRepositoryService` directly.

- `UserRepositoryService`, `CollectionRepositoryService`: the only Firestore access. Each holds an `onSnapshot` listener and exposes a `BehaviorSubject` (`user$`, `collection$`).
- `UserIdInterceptorService`: adds the current user's id to repository calls. It is not an HTTP interceptor.
- `AuthService`: Google popup sign-in; creates the user document on first login.
- `CollectionFormService`, `CollectionGroupFormService`, and one flashcard service per type: own the reactive form and the save.
- `FlashcardImportService`: one import from a CSV file: reading, comparing with the collection, saving. Provided by the component that saves (`FlashcardImportFormComponent` for an existing collection, `CreateCollectionFormComponent` for a new one). `flashcard-import.helper.ts` has the columns, their accepted names, and the rules that match rows with cards, by id and then by front and back.
- Exporting has no service: `CollectionComponent` downloads the text made by `flashcard-export.helper.ts`. An unedited file must change nothing when it is imported, so a change to one side usually needs a change to the other.
- `ModalService`: the app's single modal. `open(template)` shows content; `await getConfirmation({...})` returns a boolean.
- `MarkFlashcardsService`: marks for the open collection; provided by `CollectionComponent`.
- `LanguageService`: picks Polish or English from the browser language at startup.

Study mode is `FlashcardDisplayComponent`: it shuffles a copy of the cards in a modal. No study history is stored.

## Firebase and hosting

- `src/environments/` holds the Firebase config. Production builds use the real project, `twinklecards-3108d`; development builds use the emulators.
- `firebase.json` serves the finished build from `dist/twinkle-cards/browser`. All paths fall back to `index.html`, which share links rely on. Do not switch hosting to `frameworksBackend`: it lists support only up to Angular 20.
- `firebase.emulators.json` configures the emulators.
- Emulator data is saved to `.emulator-data/` (not in git) when the emulators are stopped with Ctrl+C.
- `isPublic` controls only whether a collection will appear in the future search. Anyone with the link can open any collection, by design. The form control for it is commented out, so it is always false today.
- `firestore.rules` holds the security rules. Editing it does not change production; the rules must be deployed.
- The live site runs on Firebase Hosting. The `gh-pages` branch is a leftover from GitHub Pages.
