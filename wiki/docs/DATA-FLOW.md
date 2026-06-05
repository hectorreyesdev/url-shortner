# Data flow

Two use-cases drive the skeleton. Both are built by a factory (`make*`) that closes over
its ports, then invoked with raw input. All port calls are `async`.

## Create a link

```mermaid
sequenceDiagram
  autonumber
  participant C as Caller
  participant UC as createLink
  participant U as Url
  participant K as KeyGenerator
  participant L as Link
  participant R as LinkRepository

  C->>UC: createLink(longUrl)
  UC->>U: Url.create(longUrl)
  alt invalid / non-http(s)
    U-->>UC: throw InvalidUrlError
    UC-->>C: rejects InvalidUrlError
  else valid
    U-->>UC: Url (normalized)
    UC->>K: next()
    K-->>UC: ShortCode
    UC->>L: Link.create(code, url, clock())
    L-->>UC: Link
    UC->>R: save(link)
    R-->>UC: void
    UC-->>C: Link
  end
```

State change: `LinkRepository.save` inserts/overwrites the link keyed by `code.value`.

## Resolve a link

```mermaid
sequenceDiagram
  autonumber
  participant C as Caller
  participant UC as resolveLink
  participant S as ShortCode
  participant R as LinkRepository

  C->>UC: resolveLink(rawCode)
  UC->>S: ShortCode.create(rawCode)
  alt malformed code
    S-->>UC: throw InvalidShortCodeError
    UC-->>C: rejects InvalidShortCodeError
  else valid code
    S-->>UC: ShortCode
    UC->>R: findByCode(code)
    alt not found
      R-->>UC: null
      UC-->>C: rejects LinkNotFoundError
    else found
      R-->>UC: Link
      UC-->>C: Link
    end
  end
```

Resolve is read-only — no state changes (until analytics adds a click increment here).

## Composition (wiring)
There's no app entry point yet. Dependencies are assembled by the caller — today the test's
`wire()` helper:

```ts
const links = new InMemoryLinkRepository();
const keys  = new PlaceholderKeyGenerator();
const createLink  = makeCreateLink({ links, keys });
const resolveLink = makeResolveLink({ links });
```

A future HTTP/serverless adapter performs this same wiring at the edge and maps domain
errors to status codes.
