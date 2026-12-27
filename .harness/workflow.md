# Workflow

A feature goes from an idea to tested code through a **contract**: an agreed scope that the developer builds and the tester checks. Small fixes don't need one.

| Step | Command | Who does it | Result |
| --- | --- | --- | --- |
| 1. Scope | `/new-contract <idea>` | main session, with the user | `contract.md` |
| 2. Build | `/develop <NNN>` | [developer agent](../.claude/agents/developer.md) | code, tests, `developer-report.md` |
| 3. Review | `/develop <NNN> <feedback>` for changes | the user | revised code and report |
| 4. Test | `/test-feature <NNN>` | [tester agent](../.claude/agents/tester.md) | `tester-report.md` with a verdict |

After a `FAIL`, run `/develop <NNN>` to fix the findings, then `/test-feature <NNN>` again. `/develop <NNN> plan only` returns the approach without changing code.

In these files, "the user" is the person running the commands. Contracts call the people using the app **visitor** (not signed in), **signed-in user** and **collection owner**.

## Files

Each contract has a folder, `.harness/contracts/<NNN>-<slug>/`, holding the files above. They are made from [templates/](templates/). Numbers have three digits and go up by one.

The contract is the source of truth. When the agreed scope changes, edit the contract and add a line to its **Changes** section, so that the tester checks what was actually agreed.

## Status

The `status` field in the contract:

| Status | Meaning | Set by |
| --- | --- | --- |
| `draft` | Being written. Running `/develop` approves it. | `/new-contract` |
| `in-development` | Being built, or failed testing | developer, or tester on `FAIL` |
| `in-review` | Built, waiting for the user | developer |
| `in-testing` | Being tested, or testing could not finish | tester |
| `done` | Passed | tester |

To list them all: `grep "^status:" .harness/contracts/*/contract.md`

## Rules for both agents

**Git.** Never commit, push, stash, switch branches or discard changes. The user reviews and commits everything.

**Checks.** Run them with the Bash tool. A check you could not run is reported as "not run", with the reason, never as passed.

Build and unit tests, always:

```
node .harness/scripts/check.mjs 2>&1 | tail -n 8
```

Rules tests, when `firestore.rules` changed:

```
npm run test:rules 2>&1 | tail -n 30
```

When the interface changed, also look at the page, as described below.

The full output of the first command is about 1,000 lines. When it fails, write it to a temporary file and search that. Known build warnings are listed in [known-issues.md](known-issues.md); the change must not add new ones.

**Running app.** If ports 4200, 8080 and 9099 are in use, the user has the app running. Use it, and never stop it. Otherwise start `npm start` and the emulators yourself, and stop them when you finish. Do not use `npm run emulators`, because it loads and overwrites the user's saved local data. This starts empty and keeps nothing:

```
npx -y firebase-tools@16.0.1 --config firebase.emulators.json emulators:start --only auth,firestore --project demo-twinklecards
```

Rules tests need port 8080 free. If the user's emulators hold it, report the rules tests as not run.

**Looking at the page.** If you have no browser tool, install `puppeteer-core` in a temporary folder outside the repository and drive the installed Chrome with it. Check:

- 1280px and 375px wide, set with `page.setViewport`
- English and Polish: start Chrome with `--lang=en` and `--lang=pl`
- signed in: the sign-in button opens an emulator popup. Choose "Add new account" and name it "Agent test". Do not use or change accounts and collections that were already there.
