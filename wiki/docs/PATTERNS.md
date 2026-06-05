# Patterns & conventions

## Architectural patterns
- **Ports & adapters (hexagonal).** Core logic depends on interfaces (`src/ports/`), never
  concrete I/O. Adapters (`src/adapters/`) implement them. Enables AWS-lead → Azure-port
  with zero core changes.
- **Value objects.** `Url` and `ShortCode` are immutable, self-validating, compared by
  value. Construction goes through a static `create()` so an invalid instance can't exist.
- **Entity with identity.** `Link`'s identity is its `ShortCode`; equality/keying is by code.
- **Factory-closure dependency injection.** Use-cases are `make<UseCase>(deps)` functions
  returning the actual use-case. No DI container, no decorators — just closures over ports.
- **Repository.** `LinkRepository` abstracts persistence; `findByCode` returns `null` (not
  throw) on a miss — the use-case decides that a miss is a `LinkNotFoundError`.
- **Injectable clock.** `createLink` takes `clock?: () => Date` for deterministic tests.

## Naming & layering conventions
- Folders mirror layers: `domain/`, `app/`, `ports/`, `adapters/<tech>/`.
- Use-case builders are named `make<Thing>` and return `async function <thing>(...)`.
- Ports are `interface`s named for the capability (`LinkRepository`, `KeyGenerator`).
- Adapters are named `<Tech><Port>` (`InMemoryLinkRepository`, `PlaceholderKeyGenerator`).
- Domain errors are `Error` subclasses ending in `Error`, with a stable `name`.
- ESM imports use explicit `.js` extensions (NodeNext). Type-only imports use `import type`.
- The dependency rule is strict: **domain imports nothing outward**; adapters/app import inward.

## Recipes

### Add a new use-case
1. Create `src/app/<verb>-<noun>.ts`.
2. Define `interface <Verb><Noun>Deps` listing the ports it needs.
3. Export `make<Verb><Noun>(deps)` returning an `async` function over raw input.
4. Validate input by constructing domain value objects (let them throw typed errors).
5. Add a test that wires in-memory adapters and asserts behavior + error cases.

### Add a new adapter (e.g. DynamoDB repo)
1. Create `src/adapters/<tech>/<tech>-<port>.ts`.
2. `implements <Port>` from `src/ports/`.
3. Keep all SDK/cloud imports **inside** this file — never leak them into domain/app.
4. Wire it at the composition edge; no use-case code changes.

### Add a new domain type
1. Create `src/domain/<thing>.ts` as a value object (private constructor + static `create`)
   or entity.
2. Throw a typed error from `src/domain/errors.ts` on invalid construction.
3. Depend only on other domain modules.

### Add a transport (HTTP/serverless) — planned
1. Create an adapter that parses the request, wires the use-cases, and calls them.
2. Map domain errors to status codes (`InvalidUrlError`/`InvalidShortCodeError` → 400,
   `LinkNotFoundError` → 404).
