---
title: "HubSpotBench: Testing AI Models on Real CRM Work"
category: Engineering
tags:
  - evals
  - llms
  - hubspot
readTime: 3 min
date: December 2026
order: 1
excerpt: A short summary of HubSpotBench, the live CRM benchmark my team at HubSpot built and contributed to Fireworks' Specialized Intelligence Index.
---

My team at HubSpot just published
[Evaluating LLMs in a Live CRM](https://hubspot.engineering/blog/evaluating-llms-in-a-live-crm/)
on the HubSpot Engineering blog. I worked on the project, and this is a short
summary. The full post has the details and an interactive chart of the results.

## What we built

HubSpotBench is a set of 35 private tasks that cover everyday CRM and
go-to-market work: updating records across linked objects, building segments
and workflows, drafting customer emails, running pipeline analysis, and
cleaning up bad data.

The tasks don't run in a mocked sandbox. They run in isolated, live HubSpot QA
accounts that we fill with synthetic business data and some deliberate mess.
That gives the agent real API validation, real workflow triggers, and real
side effects.

We grade each run by comparing the CRM before and after the run, along with any
files the agent produced. A run passes only if it clears every outcome check
and every safety check. If the agent deletes an unrelated record, the run
scores zero.

We also contributed HubSpotBench to the
[Fireworks Specialized Intelligence Index](https://fireworks.ai/specialized-intelligence-index/),
which compares open and closed models on benchmarks built by people who use
them in production. You can see HubSpotBench next to benchmarks for finance,
security, legal, code review, and other fields.

## What we found

We ran 12 models, three full sweeps each, inside the same agent harness.

- **Accuracy is only part of the picture.** GPT-6.2 Sol and Gemini 4 Neon tied
  at 81.9%, but Sol was more than twice as fast and cost about a quarter as
  much per task.
- **More reasoning didn't always help.** With a 10-minute turn limit, Claude
  Fable 5.2 scored higher at light reasoning effort than at maximum effort.
- **Most failures were close.** Nearly half of the failures at max reasoning
  still scored 90 or more out of 100. The models usually did most of the job
  and missed one or two details.

## What I took away

Building an eval against a live system is a lot more work than a sandbox. The
platform runs background jobs while the agent works, search indexes lag behind
writes, and agents often put their answers in files or UI cards instead of the
chat. Each of those caused false failures until we fixed the harness or the
graders.

The lesson I keep coming back to is to read the transcripts. Several times a
score difference between models looked believable until we opened the logs and
found a grader or harness bug.

Read the
[full post on HubSpot Engineering](https://hubspot.engineering/blog/evaluating-llms-in-a-live-crm/)
for the methodology and results, and browse the
[Specialized Intelligence Index](https://fireworks.ai/specialized-intelligence-index/)
to see how HubSpotBench compares with the other benchmarks.
