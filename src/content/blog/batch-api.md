---
title: "Claude's Batch API: half the cost for work that can wait"
description: "When to swap synchronous calls for the Message Batches API, how it works, and the gotchas worth knowing before you ship it."
date: 2026-12-14
tags: ["AI", "Back-end", "Architecture"]
---

A common pattern in LLM features: thousands of items to process, nobody waiting on the other side,
and a bill that grows with every call. Think of classifying a backlog of tickets, moderating old
content, running an eval suite before a deploy or enriching a dataset overnight.

The tempting fix is to parallelize synchronous calls or switch to a cheaper model. While studying
for the **Claude Certified Architect: Foundations** exam, I learned there's a better default for this
scenario: the **Message Batches API**.

## What it is

The Batch API is the asynchronous way to send many Messages API requests at once. You submit a list
of requests, each one is processed independently, and you collect the results later.

The trade-off is simple:

- **50% of the standard price**, on both input and output tokens.
- **No real-time answer.** Results arrive when the batch ends, within 24 hours at most. In practice,
  most batches finish in under an hour.

If someone is waiting for the response, this is the wrong tool. If nobody is, it's almost always the
right one.

## How it works

Each request has a `custom_id` and a `params` object with the same parameters you would send to the
Messages API:

```python
import anthropic

client = anthropic.Anthropic()

batch = client.messages.batches.create(
    requests=[
        {
            "custom_id": f"ticket-{ticket.id}",
            "params": {
                "model": "claude-sonnet-5-5",
                "max_tokens": 512,
                "system": "Classify the support ticket into one category.",
                "messages": [{"role": "user", "content": ticket.body}],
            },
        }
        for ticket in tickets
    ]
)

print(batch.id, batch.processing_status)  # "in_progress"
```

Then you poll until the batch ends and read the results:

```python
import time

while True:
    batch = client.messages.batches.retrieve(batch.id)
    if batch.processing_status == "ended":
        break
    time.sleep(60)

for result in client.messages.batches.results(batch.id):
    if result.result.type == "succeeded":
        save(result.custom_id, result.result.message)
    else:
        retry_later(result.custom_id, result.result.type)
```

A batch goes through three states: `in_progress`, `canceling` (right after you cancel it) and
`ended`. Each request inside it ends up with one of these results:

| Result | Meaning | Billed? |
| --- | --- | --- |
| `succeeded` | The message was generated | Yes |
| `errored` | Invalid request or server error | No |
| `canceled` | Canceled before reaching the model | No |
| `expired` | The 24-hour window ended first | No |

A failed request doesn't affect the others in the same batch.

## Limits worth knowing

- Up to **100,000 requests or 256 MB** per batch, whichever comes first. Above that, you get a `413`.
- Each `custom_id` must be unique within the batch, with 1 to 64 letters, numbers, `_` or `-`.
- Results can be downloaded for **29 days** after the batch is *created*, not after it ends.
- Some options aren't supported inside a batch: `stream: true`, Fast mode, server-side fallbacks and `max_tokens: 0`.
- Batches aren't eligible for Zero Data Retention.

Almost everything else works as usual: vision, tool use (including server tools), system prompts,
multi-turn conversations and extended thinking. Different kinds of requests can share the same batch.

## The gotchas

**Results come back in any order.** Always match them to your input by `custom_id`, never by position.
Use an id that points back to your own data, like `ticket-123`, instead of a loop index.

**Validation errors show up late.** A malformed `params` object is only reported when the whole batch
ends. Before submitting 50,000 requests, send one or two through the regular Messages API to check
the request shape.

**Long batches and caching.** Prompt caching works in batches, and the two discounts *stack*. But a
batch can run longer than the default 5-minute cache lifetime, so use the **1-hour cache** for shared
context, such as a long system prompt or few-shot examples, and keep the cached blocks identical
across requests. Cache hits in batches are best-effort, so treat them as a bonus, not a guarantee.

**Agentic results can be paused.** With server tools, a result may come back with
`stop_reason: "pause_turn"`. That isn't a failure. The turn is incomplete and can be continued with a
follow-up request.

## When to use it

| Scenario | Batch API? |
| --- | --- |
| Classify 50k documents with no deadline | ✅ Yes |
| Run a large eval suite before a deploy | ✅ Yes |
| Moderate content outside the critical path | ✅ Yes |
| Live chat with a user waiting | ❌ No, use the Messages API with streaming |
| A pipeline step that needs the answer in seconds | ❌ No |

The question I ask now is simple: **is anyone waiting for this answer?** If not, it probably belongs
in a batch. It pairs especially well with [prompt evaluation](/blog/prompt-evaluation/), since running
the whole test set on every prompt change gets much cheaper at half the price.
