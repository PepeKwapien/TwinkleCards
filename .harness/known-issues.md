# Known issues

Found by reading and running the code on 2026-12-24. Remove entries as they are fixed.

## Tooling

- **The initial bundle is 1.15 MB** (about 293 kB compressed), against 757 kB before the Angular 22 upgrade. The growth is in libraries, mainly Firestore and `re2js`, which Firestore pulls in. The build fails above 1.2 MB. Two component stylesheets, for the landing page and a collection group, also exceed the 2 kB warning limit.
- **AngularFire warns that Firebase calls run outside an injection context.** Only writes and sign-in still do. Reads and listeners are wrapped, because without that a collection opened right after signing in stayed on the loader.
- Sass `@import` is deprecated and will be removed in Dart Sass 3. The styles need to move to `@use`.
- `@angular/animations` is deprecated. It is used in study mode.
- **Deploying has not been tried since the upgrade.** The build output moved to `dist/twinkle-cards/browser`, and `npm run deploy` still passes `--base-href=/TwinkleCards/`, which looks left over from GitHub Pages. Try a Firebase preview channel first.

## Security and privacy

- **User emails are readable by anyone who knows the user's id**, and collections contain their owner's id. Showing the author reads the owner's whole `users` document. The fix is to store the author's name elsewhere, then restrict `users` to its owner.

## Bugs seen in the code, not yet reproduced

- Opening a collection that does not exist shows the loader forever (`CollectionComponent` filters out `undefined`). Denied reads probably do the same, since the listener has no error handler.
- Signing out does not stop the user document listener (`UserRepositoryService.clearUser`).
- Two groups with the same name cannot be told apart, so a collection can land in the wrong one.
- Deleting a flashcard leaves its id in `markedFlashcards`.
- Editing the same collection in two tabs or devices at once can lose changes, because an edit by hand rewrites the whole array. Importing a file does not have this problem.
- Failed saves show no message to the user, except when importing a file.
- Changing the sort order while a search is active does nothing until the search changes (`CollectionComponent.sort` does not reorder the filtered list). Reproduced on 2026-12-27.

## Unfinished

- Global search: the navbar input is commented out, and `navigateToSearch` goes to `search/:term`, which has no route.
