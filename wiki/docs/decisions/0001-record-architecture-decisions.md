# 0001 — Record architecture decisions

- **Status:** Accepted
- **Date:** 2026-06-04

## Context
We want a durable, reviewable record of the significant choices behind this project (e.g.
hexagonal layering, cloud lead/port strategy, code-generation approach) so future
contributors understand the *why*, not just the *what*. Decisions scattered across commit
messages and chat are hard to find later.

## Decision
We will record architecture decisions as **ADRs** (Architecture Decision Records, Nygard
format) in `wiki/docs/decisions/`, numbered sequentially from `0001`, using
`0000-template.md` as the template. Each significant decision gets its own file with Status,
Context, Decision, and Consequences. ADRs are linked from the relevant living doc.

## Consequences
- New significant decisions add an ADR during `/wrap`; superseded ones are marked, not deleted.
- Living docs stay concise and point to ADRs for rationale and history.
- Slight overhead per decision, paid back in onboarding and review clarity.
