# Glossary

The ubiquitous language for the project.

- **Link** — a stored mapping from a short code to an original URL; identity is its code.
- **Short code** — the 7-character base62 identifier in a short URL (value object `ShortCode`).
- **Long URL / original URL** — the absolute `http`/`https` URL a link points to (`Url`).
- **Resolve** — look up a short code and return its link (the redirect target).
- **Create** — turn a long URL into a new link with a freshly generated code.
- **base62** — alphabet `0-9 A-Z a-z` (62 symbols) used to encode short codes.
- **Value object** — immutable, self-validating type compared by value (`Url`, `ShortCode`).
- **Entity** — object with identity over time (`Link`, identified by its code).
- **Port** — an interface defining a capability the core needs (`LinkRepository`,
  `KeyGenerator`).
- **Adapter** — a concrete implementation of a port (in-memory now; cloud later).
- **Use-case** — an application operation orchestrating the domain (`createLink`,
  `resolveLink`), built by a `make*` factory.
- **Factory-closure DI** — passing dependencies to a `make*` function that closes over them.
- **Key Generation Service (KGS)** — planned source of pre-generated short codes; the
  skeleton uses a placeholder counter instead.
- **Walking skeleton** — a thin end-to-end implementation (real domain + ports, stub
  adapters) that exercises the architecture before real infrastructure exists.
- **AWS-lead → Azure-port** — build on AWS first, then port to Azure by swapping adapters,
  with no domain/use-case changes.
- **Clock** — injectable `() => Date` used for deterministic timestamps in tests.
