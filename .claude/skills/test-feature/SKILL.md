---
name: test-feature
description: Have the tester agent check a built feature contract and report its verdict.
argument-hint: <contract number, e.g. 001>
disable-model-invocation: true
---

Arguments: $ARGUMENTS

The tester agent does the work, so do not test or fix anything yourself in this session.

1. **Find the contract.** Match the first word to one folder in `.harness/contracts/` by number (`1` and `001` are the same) or by slug. If it is missing or does not match exactly one, list the contracts with their status and stop.
2. **Check that it is built.** If there is no `developer-report.md`, or its status is not `implemented`, say that it has to go through `/develop <NNN>` first and stop.
3. **Clear the way.** If the work changed `firestore.rules` and port 8080 is in use, ask the user to stop their emulators first, because the rules tests need that port.
4. **Launch the agent.** Use the Agent tool with `subagent_type: "tester"`. The prompt contains the contract folder, and any further text from the user word for word. Do not add the developer's claims or your own opinion, so that the check stays independent.
5. **Pass on the result:** the verdict, each high and medium finding in one line, the tests it added, the check results and a link to `tester-report.md`.
   - `FAIL`: suggest `/develop <NNN>` to fix the findings.
   - `INCOMPLETE`: say what is needed to finish, then to run `/test-feature <NNN>` again.
   - A pass: say that it is ready to commit together with the contract folder. Do not commit it yourself.
