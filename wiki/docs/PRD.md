# PRD — URL Shortener + Analytics

## Problem
Long URLs are unwieldy to share, hard to brand, and opaque to measure. We want a service
that turns an arbitrary long URL into a short, stable code, redirects on lookup, and
(later) records click analytics — built cloud-portably so it can run AWS-first and be
ported to Azure without rewriting business logic.

## Goals
- Create a short code for any valid `http`/`https` URL.
- Resolve a short code back to its original URL (the redirect target).
- Keep the core domain free of any cloud/runtime dependencies so it ports cleanly.
- Lay a hexagonal foundation where storage and code-generation are swappable adapters.

## Non-goals (for now)
- No custom/vanity aliases, expiry, or edit/delete of links yet.
- No authentication, rate limiting, or multi-tenant accounts yet.
- No real analytics pipeline yet (it's named in the vision, not built).
- No HTTP transport, deployment, or persistence beyond in-memory yet.

## Users / personas
- **End user** — clicks a short link, expects a fast redirect to the original URL.
- **Link creator** — submits a long URL, gets a short code back.
- **Analyst** (future) — queries click counts and trends.
- **Operator** (future) — deploys and monitors the service on AWS/Azure.

## User stories / use-cases
- *Create:* As a link creator, I submit a long URL and receive a 7-char short code.
- *Resolve:* As an end user, I hit a short code and am sent to the original URL.
- *Reject bad input:* Malformed URLs and malformed codes fail loudly with a clear error.
- *(Future) Analytics:* As an analyst, I see how often each link was resolved.

## Scope
**In (now):** `createLink` and `resolveLink` use-cases; `Url`, `ShortCode`, `Link` domain
types; in-memory repository and placeholder key generator; round-trip tests.
**Out (now):** HTTP/serverless handlers, durable storage, real key-generation service,
analytics, auth. Tracked as future adapters behind existing ports.

## Success metrics
- Round-trip correctness: a created code always resolves to the original (normalized) URL.
- Portability: swapping an adapter requires **zero** changes to domain or use-cases.
- Resolve latency target (future, with real store): p99 < 50 ms.

## Open questions
- Short-code allocation: pre-generated pool (KGS) vs. hash-of-URL vs. counter? (skeleton
  uses a placeholder counter.)
- Collision/idempotency policy: should re-submitting the same URL reuse a code?
- Analytics store and ingestion path (stream vs. synchronous increment)?
- Cloud lead/port specifics: DynamoDB vs. Cosmos data shapes; Lambda vs. Functions.
