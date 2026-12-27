---
name: new-contract
description: Agree the scope of a new feature with the user and write it down as a contract in .harness/contracts, for /develop and /test-feature to work from.
argument-hint: <what the feature should do>
disable-model-invocation: true
---

The user wants a contract for this feature: $ARGUMENTS

If that is empty, ask what people should be able to do and why, and wait for the answer. Write no app code in this session.

1. **Load the context.** Read `.harness/workflow.md`, `.harness/templates/contract.md`, `.harness/architecture.md`, `.harness/roadmap.md` and `.harness/known-issues.md`, and look at the code the feature touches. Do not ask again about anything the roadmap has already settled.
2. **Ask.** Use AskUserQuestion once, with at most 4 questions, for the decisions that most change the scope, what people see or what is stored. Put your recommended option first. Typical ones:
   - what is left out; if the idea is really several features, suggest a split and write a contract for the first part only
   - who may do it: visitor, signed-in user or collection owner
   - limits, duplicates, and what happens when something fails
   - what happens to existing documents, whenever the stored shape changes

   Leave implementation choices to the developer. Skip this step if nothing important is unclear.
3. **Write the contract.** Take the next number after the highest in `.harness/contracts/` (`001` if there is none) and a short kebab-case slug. Create `.harness/contracts/<NNN>-<slug>/contract.md` from the template.
   - Every requirement has at least one acceptance criterion that can be observed in the app or in a test.
   - Criteria cover failure and empty cases, and both flashcard types where cards are involved.
   - New text is given in English and Polish.
   - Anything still undecided goes under Open questions. Do not present a guess as something the user agreed to.
4. **Link it.** If the feature is on the requested list in `.harness/roadmap.md`, add a link to the contract there.
5. **Hand over.** Give the path, what is in and out of scope, the choices you made that the user has not confirmed, and any open questions. Say that they can edit the file or ask for changes here, and that running `/develop <NNN>` approves it.
