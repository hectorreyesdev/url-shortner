# url-shortener — wiki

Living documentation + build journal for a **hexagonal (ports-and-adapters) URL shortener
+ analytics**, written in TypeScript/Node. The repo is currently a *walking skeleton*: the
domain, use-cases, and ports are real, wired to in-memory adapters, with the cloud
adapters (AWS-lead → Azure-port) still ahead. These docs explain how the app works today
and where it's heading.

## Table of contents

### Living docs (`docs/`)
- [PRD](docs/PRD.md) — problem, goals, scope, success metrics
- [Stack](docs/STACK.md) — languages, tooling, versions, and why
- [Architecture](docs/ARCHITECTURE.md) — layering, components, boundaries
- [Data model](docs/DATA-MODEL.md) — domain entities & value objects + ERD
- [Data flow](docs/DATA-FLOW.md) — use-case sequence diagrams
- [Patterns](docs/PATTERNS.md) — ports-and-adapters, DI, value objects, recipes
- [API](docs/API.md) — current use-case contracts + intended HTTP surface
- [Runbook](docs/RUNBOOK.md) — install, run, test, build, teardown
- [Glossary](docs/GLOSSARY.md) — the ubiquitous language

### Decisions (`docs/decisions/`)
- [ADR template](docs/decisions/0000-template.md)
- [0001 — Record architecture decisions](docs/decisions/0001-record-architecture-decisions.md)

### Knowledge & journal
- [notes/](notes/README.md) — evergreen project knowledge (committed)
- `raw/`, `logs/` — local build journal (gitignored)

Run **`/wrap`** (or just say "wrap this build") at the end of a session to keep these current.
