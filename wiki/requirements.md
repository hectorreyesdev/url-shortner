# URL Shortener — Requirements (Phase 1)

  > Discovery / requirements for build #1. Defines the public contract, the
  > non-functional targets (as numbers), and the capacity model that justifies
  > the architecture. Feeds the Phase 2 ADRs.

  **Domains:** `hr.dev` → redirects (public short links) · `api.hr.dev` → API

  ---

  ## Section A — API Surface

  ### 1. Create link
  POST  api.hr.dev/links
  Header: Idempotency-Key:         # optional; retries return the same code (24h window)
  Body:   { "url": "https://…", "expiresAt"?: "" }   # expiresAt omitted = never expires

  201 Created
    Location: https://api.hr.dev/links/{shortCode}     # resource's canonical URL
    Body: { "shortCode": "aZ3x9", "shortUrl": "https://hr.dev/aZ3x9", "expiresAt": null }

  400  malformed body / URL fails http(s) scheme allow-list   (the Url value object)
  429  rate limited
  413  URL too long            (optional)
  - No custom aliases (keyspace stays KGS-only; no 409 / reserved-word handling).
  - Idempotency via client `Idempotency-Key` header (retry-safe; dedup is key-scoped).

  ### 2. Resolve / redirect  (99% of traffic)
  GET  hr.dev/{shortCode}

  302 Found
    Location:

  404  unknown code
  410  Gone — expired link
  - 302 (not 301): every click reaches origin → analytics-visible.
  - Side effect = async fire-and-forget click event, off the hot path.

  ### 3. Get stats  (CQRS read model — v2 time-series)
  GET  api.hr.dev/links/{shortCode}/stats?from=&to=&granularity=day|hour

  200 OK
    Body: { "shortCode": "aZ3x9", "totalClicks": 12345,
            "granularity": "day",
            "series": [ { "ts": "2026-06-01", "clicks": 100 }, … ] }

  404  unknown code        (stats survive expiry — no 410 here)
  - Public / no-auth for v1 (would add 401/403 if made private later).
  - Eventually consistent — counts lag the read model by seconds.

  ---

  ## Section B — Non-functional requirements

  - Read:write ratio ........ 100:1 (public shortener; campaign/viral links pull the average up)
  - Latency (redirect) ...... p99 < 50ms  (cache-hit common case; the user-facing promise)
  - Latency (create) ........ p99 < 500ms (human on a form; room for KGS/DB work)
  - Availability (redirect) . 99.99% (four nines) — public promise
  - Availability (create) ... 99.9%  (three nines) — recoverable via retry
  - Consistency ............. resolution = read-your-writes; click counts = eventually consistent
  - Durability .............. mappings = maximally durable (DynamoDB multi-AZ + PITR);
                              click events = best-effort (some loss/dup OK, at-least-once)
  - Retention ............... never-expire by default; opt-in expiresAt → DynamoDB TTL
  - Rate limit .............. 10 creates/sec per-IP → 429
  - Cost posture ............ spend on the read path; economize writes; analytics is cheap/best-effort
  
  **Safe-to-promise note:** the read-vs-write availability asymmetry holds because the
  redirect path is failure-domain-isolated from the write path (reads never touch KGS/create).
  A write outage degrades the system to read-only — existing links keep resolving.

  ---

  ## Section C — Capacity model

  Horizon = 5 years · peak = 3× average · ~86,400 s/day.

  - Writes ........ ~40/sec avg, ~120/sec peak
  - Reads ......... ~4,000/sec avg, ~12,000/sec peak   ← headline load
  - Storage ....... 6B records × ~500B ≈ 3 TB           (not the constraint)
  - Keyspace ...... base62, length 7 → 3.5T codes (~0.17% used at 5yr) → ~3,000-yr runway
  - Cache hot set . ~20% of ~350M daily reads × ~500B ≈ 15–35 GB → one Redis node + replica

  **Conclusion:** this is a read-throughput problem, not a storage problem. The cache
  (Redis cache-aside) + CDN (CloudFront) + 302 redirect target the 12k reads/sec peak;
  storage and keyspace are comfortably solved.
  
  ---
  
  ## Derivation notes (for the record)
  
  - Writes/sec: 100M/month ÷ ~2.6M s/month ≈ 40/sec; ×3 peak ≈ 120/sec.
  - Reads/sec: 40 × 100 (ratio) = 4,000/sec avg; ×3 peak = 12,000/sec.
  - Storage: 100M/month × 12 × 5 = 6B records; × 500 bytes = 3 × 10¹² B = 3 TB.
  - Keyspace: 62⁷ ≈ 3.52 × 10¹² vs 6 × 10⁹ needed → 0.17% utilization.
  - Cache: 4,000/sec × 86,400 ≈ 350M reads/day; × 20% × ~500B ≈ 15–35 GB.