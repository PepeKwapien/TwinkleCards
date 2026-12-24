# Known issues

Found by reading and running the code on 2026-12-24. Remove entries as they are fixed.

## Tooling

- **The production build passes with warnings**: the initial bundle is 757 kB against a 500 kB warning limit (1 MB is an error), and three component stylesheets exceed 2 kB.
- Angular 16 is out of support and does not list Node 26 as supported. Install and build still worked on Node 26.13.1.

## Security and privacy

- **User emails are readable by anyone who knows the user's id**, and collections contain their owner's id. Showing the author reads the owner's whole `users` document. The fix is to store the author's name elsewhere, then restrict `users` to its owner.

## Bugs seen in the code, not yet reproduced

- Opening a collection that does not exist shows the loader forever (`CollectionComponent` filters out `undefined`). Denied reads probably do the same, since the listener has no error handler.
- Signing out does not stop the user document listener (`UserRepositoryService.clearUser`).
- Two groups with the same name cannot be told apart, so a collection can land in the wrong one.
- Deleting a flashcard leaves its id in `markedFlashcards`.
- Editing the same collection in two tabs or devices at once can lose changes, because an edit rewrites the whole array.
- Failed saves show no message to the user.

## Unfinished

- Global search: the navbar input is commented out, and `navigateToSearch` goes to `search/:term`, which has no route.
