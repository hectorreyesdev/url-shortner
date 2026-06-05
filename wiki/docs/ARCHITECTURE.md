# Architecture

A **hexagonal / ports-and-adapters** TypeScript service. Business rules live in a pure
core; everything that touches the outside world (storage, code generation, and eventually
HTTP and cloud) is an adapter plugged into a port. The dependency rule points **inward**:
domain knows nothing about app, app knows nothing about adapters.

## System context

```mermaid
flowchart LR
  creator[Link creator] -->|long URL| app
  enduser[End user] -->|short code| app
  subgraph app[URL Shortener service]
    uc[Use-cases]
  end
  app -->|save / find| store[(Link store)]
  app -->|next code| kgs[Key generator]
  store -.->|skeleton| mem[(In-memory Map)]
  store -.->|planned| cloud[(DynamoDB / Cosmos)]
```

## Layers

```mermaid
flowchart TB
  subgraph adapters[Adapters · outermost]
    mem[InMemoryLinkRepository]
    pkg[PlaceholderKeyGenerator]
    http[/HTTP/serverless handler — planned/]
  end
  subgraph ports[Ports]
    lr[[LinkRepository]]
    kg[[KeyGenerator]]
  end
  subgraph appl[Application · use-cases]
    cl[makeCreateLink]
    rl[makeResolveLink]
  end
  subgraph domain[Domain · innermost, pure]
    url[Url]
    sc[ShortCode]
    link[Link]
    err[Errors]
  end
  mem -. implements .-> lr
  pkg -. implements .-> kg
  cl --> lr
  cl --> kg
  rl --> lr
  cl --> domain
  rl --> domain
  http --> cl
  http --> rl
```

- **Domain** (`src/domain/`) — `Url`, `ShortCode` (value objects), `Link` (entity), and
  domain `Errors`. Pure TypeScript, no imports outside the domain. Self-validating: an
  invalid value object can never be constructed.
- **Application** (`src/app/`) — `makeCreateLink`, `makeResolveLink`. Factory functions that
  take their dependencies (ports) and return the use-case function. Orchestrate the domain;
  hold no I/O themselves.
- **Ports** (`src/ports/`) — `LinkRepository`, `KeyGenerator` interfaces. The seams. Async
  by design to match future remote stores.
- **Adapters** (`src/adapters/`) — `InMemoryLinkRepository`, `PlaceholderKeyGenerator`
  today; cloud + transport adapters later. Implement ports.

## Cross-cutting concerns
- **Config / DI** — no framework; dependencies are passed explicitly to the `make*`
  factories (factory-closure DI). Composition happens at the edge (e.g. the test `wire()`
  helper today; a handler later).
- **Errors** — typed domain errors (`InvalidUrlError`, `InvalidShortCodeError`,
  `LinkNotFoundError`). Adapters translate them to transport responses (400/404) later.
- **Clock** — injectable into `createLink` (`clock?: () => Date`) for deterministic tests;
  defaults to wall-clock.
- **Logging / auth / observability** — not yet present; will live in adapters, never the
  domain.

## Key boundaries & dependencies
- The **only** way into the core is through a use-case factory; the **only** way out is
  through a port. This is what makes the AWS-lead → Azure-port goal a swap, not a rewrite.
- Domain depends on nothing external (uses the built-in `URL`), keeping it portable.
