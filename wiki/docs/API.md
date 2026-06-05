# API

There is **no external (HTTP) API yet** — the skeleton exposes its capabilities as in-process
use-case functions. This documents the current programmatic contract and sketches the
intended HTTP surface.

## Current contract (in-process use-cases)

### `makeCreateLink(deps) → createLink`
```ts
makeCreateLink(deps: {
  links: LinkRepository;
  keys: KeyGenerator;
  clock?: () => Date;        // defaults to () => new Date()
}): (longUrl: string) => Promise<Link>
```
- **Input:** a raw long URL string.
- **Returns:** the persisted `Link` (`{ code, url, createdAt }`).
- **Throws:** `InvalidUrlError` for a malformed or non-`http(s)` URL.

### `makeResolveLink(deps) → resolveLink`
```ts
makeResolveLink(deps: {
  links: LinkRepository;
}): (rawCode: string) => Promise<Link>
```
- **Input:** a raw short-code string.
- **Returns:** the stored `Link`.
- **Throws:** `InvalidShortCodeError` (malformed code), `LinkNotFoundError` (no such link).

### Ports (the seams you implement)
```ts
interface LinkRepository {
  save(link: Link): Promise<void>;
  findByCode(code: ShortCode): Promise<Link | null>;   // null on miss
}

interface KeyGenerator {
  next(): Promise<ShortCode>;
}
```

## Error model
| Error | Meaning | Future HTTP status |
|---|---|---|
| `InvalidUrlError` | URL malformed or not `http`/`https`. | 400 |
| `InvalidShortCodeError` | Code is not 7 base62 chars. | 400 |
| `LinkNotFoundError` | No link stored for a valid code. | 404 |

## Intended HTTP surface (planned, not built)
| Method | Path | Body / params | Success | Errors |
|---|---|---|---|---|
| `POST` | `/links` | `{ "url": "<long url>" }` | `201 { code, shortUrl }` | 400 invalid URL |
| `GET` | `/{code}` | path `code` | `302 Location: <original>` | 400 bad code · 404 not found |
| `GET` | `/links/{code}` (maybe) | path `code` | `200 { code, url, createdAt }` | 400 · 404 |
| `GET` | `/links/{code}/stats` (future) | path `code` | `200 { clicks, ... }` | 404 |

These will be served by a serverless adapter (Lambda → Functions) that wires the use-cases
and maps the error model above.
