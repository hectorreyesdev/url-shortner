# Data model

The domain is modeled in memory for the skeleton — there's no database schema yet. Types
live in `src/domain/`.

## Entities & value objects

### `Link` (entity)
Identity is its `ShortCode`; two Links with the same code are the same link. Immutable.

| Field | Type | Notes |
|---|---|---|
| `code` | `ShortCode` | Identity / key. |
| `url` | `Url` | The normalized original URL. |
| `createdAt` | `Date` | When the link was created (injectable clock). |

### `ShortCode` (value object)
| Field | Type | Notes |
|---|---|---|
| `value` | `string` | Exactly 7 base62 chars (`/^[0-9A-Za-z]{7}$/`). |

- `SHORT_CODE_LENGTH = 7`. Created via `ShortCode.create(raw)`, which throws
  `InvalidShortCodeError` on a bad pattern. Compared by value (`equals`).

### `Url` (value object)
| Field | Type | Notes |
|---|---|---|
| `value` | `string` | Normalized serialization of an `http`/`https` URL. |

- Created via `Url.create(raw)` using the WHATWG `URL`; only `http:`/`https:` allowed.
  Throws `InvalidUrlError` otherwise. Stored normalized so equal URLs compare equal.

### Domain errors
`InvalidShortCodeError`, `InvalidUrlError`, `LinkNotFoundError` — plain `Error` subclasses
with descriptive messages and stable `name`s.

## ER diagram

```mermaid
erDiagram
  LINK {
    string code PK "7 base62 chars (ShortCode)"
    string url "normalized http/https (Url)"
    datetime createdAt
  }
```

The model is intentionally single-entity for the skeleton. A future `CLICK` entity (for
analytics) would reference `LINK.code`:

```mermaid
erDiagram
  LINK ||--o{ CLICK : "resolved by"
  LINK {
    string code PK
    string url
    datetime createdAt
  }
  CLICK {
    string code FK
    datetime at
    string referrer "planned"
  }
```

## Invariants / constraints
- A `ShortCode` is always exactly 7 base62 characters — enforced at construction.
- A `Url` is always an absolute `http`/`https` URL, stored normalized.
- A `Link`'s identity is its code; the in-memory repo keys on `code.value`.
- Re-saving the same code **overwrites** (the `Map.set` semantics) — no collision policy yet.

## Persistence note (planned)
The `LinkRepository` port will be backed by DynamoDB (AWS) then Cosmos DB (Azure). Expected
shape: partition key = `code`, attributes `url`, `createdAt`. Indexes/migrations TBD when the
adapter lands.
