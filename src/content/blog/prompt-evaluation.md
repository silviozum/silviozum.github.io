---
title: "Prompt evaluation: treat your prompts like code"
description: "Why “it looked fine when I tried it” isn't a test, and how to build a small, repeatable eval loop for LLM prompts."
date: 2026-12-04
tags: ["AI", "Architecture"]
---

While studying for the **Claude Certified Architect: Foundations** exam, one idea kept coming back in
almost every domain: a prompt isn't done when it works once. It's done when you can *prove* it keeps
working as the inputs, the model and the prompt itself change.

That's what prompt evaluation is about. If you already write tests for your code, you know most of it.

## The problem with “vibe checking”

The usual workflow goes like this: write a prompt, try it with two or three inputs, tweak a sentence,
try again, ship. It feels productive, but it has the same problems as testing code by clicking around:

- You only see the inputs you happened to think of, usually the happy path.
- A change that fixes one case can quietly break three others.
- “Better” becomes an opinion, so two people tuning the same prompt will disagree.

When outputs vary between runs, the cause is often an **ambiguous instruction**, not the model.
But you can't tell which instruction is ambiguous without a set of cases that exposes it.

## The eval loop

An eval is a repeatable experiment with four parts:

1. **Success criteria:** what “good” means, written down and as measurable as possible.
2. **A test dataset:** representative inputs, including the ugly ones.
3. **A grader:** something that scores each output against the criteria.
4. **A comparable score:** so every prompt change is a before and after, not a feeling.

Then you iterate: change the prompt, run the whole set, compare the score, and keep or revert.

### 1. Define success criteria first

Vague: *“the summary should be good.”*
Specific: *“the summary has at most 3 sentences, mentions the customer's main complaint, and never
invents an order number.”*

Specific criteria do two things. They make grading possible, and they usually improve the prompt
itself: if you can't describe the expected output, the model can't either.

### 2. Build a dataset that includes edge cases

Start small. Twenty to fifty cases are enough to learn a lot, as long as they reflect real traffic:

- typical inputs, the bulk of what you see in production;
- edge cases, such as empty input, very long input, mixed languages or missing fields;
- ambiguous or adversarial inputs, where you're not sure what the right answer is.

The ambiguous ones are the most valuable. They force you to decide the rule, and that rule often
becomes a few-shot example in the prompt.

### 3. Pick the right grader

There are three kinds, and the order matters. Prefer the cheapest one that is reliable:

| Grader | Good for | Trade-off |
| --- | --- | --- |
| **Code-based** (exact match, regex, JSON schema validation) | Classification, extraction, structured output | Fast and deterministic, but can't judge tone or nuance |
| **LLM-as-judge** (a model scores the output with a rubric) | Summaries, tone, helpfulness, faithfulness to a source | Scales well, but needs an explicit rubric and occasional spot checks |
| **Human review** | Calibrating the other two, high-stakes cases | Most accurate, but slow and expensive |

For an LLM judge, give it a clear rubric and ask for its reasoning *before* the score. A judge that
only answers “8/10” is as unreliable as the prompt you're testing.

```python
JUDGE_PROMPT = """
You are grading a customer-support summary.

<rubric>
- Mentions the customer's main complaint (yes/no)
- At most 3 sentences (yes/no)
- Contains no facts that are not in the original ticket (yes/no)
</rubric>

<ticket>{ticket}</ticket>
<summary>{summary}</summary>

Think through each rubric item inside <thinking> tags,
then answer with a JSON object: {{"complaint": bool, "length": bool, "faithful": bool}}
"""
```

### 4. Compare scores, not impressions

Run the full dataset on every change and keep the results. A simple table of prompt version by pass
rate per criterion is enough to notice when a “small wording tweak” improved faithfulness but broke
the length rule.

## When the answer isn't a better prompt

This was the most useful lesson from the certification material: some failures shouldn't be fixed
with prompting at all.

If a requirement is **deterministic**, like “the output must always be valid JSON for this schema” or
“this business rule can never be broken”, more instructions and examples only improve the *average*.
The right fix is structural:

- use tool use or JSON outputs with a schema;
- validate the response in code;
- on failure, **retry with the specific validation error**, not with the same prompt again.

Your eval will point you there. If a criterion stays at 97% no matter how you rephrase the prompt,
it's probably a job for validation, not for wording.

## Running evals at scale

Once the dataset grows to hundreds or thousands of cases, running it synchronously gets slow and
expensive. Evals don't need real-time answers, which makes them a great fit for asynchronous batch
processing. I wrote about that in the [Batch API post](/blog/batch-api/).

## Takeaways

- Write down what “good” means before tuning the prompt.
- Keep a dataset of real and edge cases, and add to it every time something breaks in production.
- Use code graders where you can, LLM judges with explicit rubrics where you must, and humans to calibrate both.
- If a rule must never fail, enforce it with schemas and validation, not with more prompt.

Prompts are part of the system, and they deserve the same discipline as the rest of the code.
