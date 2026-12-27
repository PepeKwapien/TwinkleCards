# Conventions

Follow the existing code unless the user has agreed to a change of direction.

## TypeScript and Angular

- 4-space indent, single quotes, semicolons, lines up to about 130 characters. `.editorconfig` says 2 spaces, but the app code uses 4.
- Components belong to an NgModule: `HomeModule`, `CollectionModule`, `SharedModule` (used by both), or `AppModule`.
- Components set `standalone: false` and `changeDetection: ChangeDetectionStrategy.Eager`, which keeps the behavior from before the Angular 22 upgrade. Without the second, a component updates only when its inputs or signals change.
- Templates use `@if` and `@for`, not `*ngIf` and `*ngFor`.
- Private members start with `_`. Templates read state through public getters.
- Import with `src/app/...` paths.
- Interfaces start with `I`. Use `@Input({ required: true })` for mandatory inputs.
- Components do not call Firestore; add a repository method. Wrap reads and listeners there in `runInInjectionContext`, or the screen may not update when data arrives.
- Unsubscribe in `ngOnDestroy`.
- Create and edit forms are thin wrappers around a shared form body, which takes a `buttonTemplate` and `buttonCallback`.

## Text

1. Add the key to `src/app/language/language-resource.interface.ts`.
2. Implement it in `english.ts` and `polish.ts`.
3. Expose it from the component with a getter using `languageResouce`.

`languageResouce` and `ILanguareResource` are misspelled throughout the code. Use them as they are; rename only as a separate change.

## Styles

- The look is described in [design.md](design.md). Build new screens from its blocks before adding styles.
- Global SCSS partials are in `src/styles/` and use `@import`. Take colors from `color.scss` and sizes, fonts and shadows from `shared.scss`; do not hardcode them. Components may import only these two, because the others output CSS.
- The mobile breakpoint is `max-width: 600px`. Study mode also has a layout for a phone held sideways (`max-height: 500px`).
- Component styles over 2 kB trigger a build warning, and over 4 kB fail the production build.
- Group colors are `pink`, `green`, `yellow`, `blue`. A new one must be added to `color.type.ts`, `collection-group-color.enum.ts` and `$tones` in `color.scss`.

## Tests

Specs sit next to the source (Jasmine and Karma). Tests must never reach a Firebase server. Use the helpers in `src/app/testing/`:

- `createFirebaseFakes()` for components and services: fake auth and repositories, with streams the test controls.
- `createOfflineFirestore()` for repositories: a real client that never connects. Do not await its writes.
- `FakeFirestoreServer` for transactions, together with the offline client: they would reach the server without it.
- `chooseFile()` for the import field: chooses a file and waits until it is read.

Import the real feature module instead of declaring a component on its own, so that missing declarations are caught.
