# TwinkleCards✨

TwinkleCards is an app for people looking for a place to store their flashcard and use them to study.

![image](https://github.com/PepeKwapien/TwinkleCards/assets/51708716/c780fe98-c444-4304-83ae-ad6267f2cc86)

## Motivation

I needed to organize my flashcards with japanese words 😅

It was so frustrating to search for that one specific word and not being able to find it in Google Translator or [Jisho](https://jisho.org/)

## How to use

You can visit the project [here](https://twinklecards.kwapien.dev/) and sign in using your Google account (who wants to remember another password...)

## Features

You can create your own flashcard collections and manage them.

You are free to create as many collections as you want. You can interact with flashcards and learn with them by displaying them in random order

You can also share the link to your collection with friends

## Future features

Searching for collections of others inside the app

## Run it locally

The app runs on your computer against the [Firebase emulators](https://firebase.google.com/docs/emulator-suite), so you don't need a Firebase account and can't change real data.

You need:

-   [Node.js](https://nodejs.org/) 26, or a recent 22 or 24 release
-   [Java](https://adoptium.net/temurin/releases/) 25 or later, for the emulators
-   Google Chrome, for the unit tests

Install the packages once:

```
npm ci
```

Then use two terminals:

```
npm run emulators
```

```
npm start
```

Open http://localhost:4200. When you sign in, the emulator offers made-up accounts instead of your Google account.

You can view and edit the local data at http://localhost:4000. Stop the emulators with `Ctrl+C` to keep the data for next time; it is saved in `.emulator-data`. Delete that folder to start fresh.

If the page loads but signing in fails, check that the emulators are running.

## Checks

| What                            | Command                           |
| ------------------------------- | --------------------------------- |
| Production build and unit tests | `node .harness/scripts/check.mjs` |
| Unit tests, rerun on changes    | `npm test`                        |
| Firestore security rules        | `npm run test:rules`              |

Stop the emulators before testing the rules, because both use the same port.

## Deploy

The app is hosted on Firebase Hosting. Log in once with an account that has access to the project:

```
npx firebase-tools@16.0.1 login
```

1.  Publish a preview. It prints a temporary address that works for 7 days and leaves the live site alone:

    ```
    npm run deploy:preview
    ```

    **The preview uses the real database.** Use a throwaway collection for testing.

2.  Publish the live site:

    ```
    npm run deploy
    ```

To undo a release, roll back in the Firebase console under Hosting, in the release history.

These commands do not publish `firestore.rules`. When the rules change, publish them separately:

```
npx firebase-tools@16.0.1 deploy --only firestore:rules
```
