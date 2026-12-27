---
name: develop
description: Have the developer agent build a feature contract, revise it after feedback, or fix the tester's findings.
argument-hint: <contract number, e.g. 001> [plan only | feedback]
disable-model-invocation: true
---

Arguments: $ARGUMENTS

The first word is the contract. The rest, if any, is the user's text. The developer agent does the work, so do not build or fix anything yourself in this session.

1. **Find the contract.** Match the first word to one folder in `.harness/contracts/` by number (`1` and `001` are the same) or by slug. If it is missing or does not match exactly one, list the contracts with their status and stop.
2. **Choose the mode.** Take the first row that applies:

   | Situation | Mode |
   | --- | --- |
   | The text says "plan only" | plan |
   | There is no `developer-report.md`, or its status is `plan only` or `blocked on questions` | implement |
   | The contract is `in-development` and the verdict in `tester-report.md` is `FAIL` | fix |
   | There is text | revise |
   | None of these | Tell the user the contract's status and ask what to change. If it is `in-review`, mention `/test-feature <NNN>`. Stop. |

3. **Clear the way.** In implement mode, if the contract has open questions, ask them with AskUserQuestion and write the answers into the contract. In every mode except plan, if the work changes `firestore.rules` and port 8080 is in use, ask the user to stop their emulators first, because the rules tests need that port.
4. **Launch the agent.** Use the Agent tool with `subagent_type: "developer"`. The prompt contains the contract folder, the mode and the user's text word for word. Add no instructions of your own: the agent's definition and the harness cover the rest.
5. **Pass on the result:** the status, what now works, risky assumptions, the check results and a link to `developer-report.md`.
   - Blocked on questions: ask them with AskUserQuestion, write the answers into the contract with a line under Changes, and suggest running `/develop <NNN>` again.
   - Implemented: suggest reviewing it with the report's manual steps, then `/develop <NNN> <feedback>` or `/test-feature <NNN>`.
