# Runbook

Local-only walking skeleton — no deployment, no external services, no secrets yet.

## Prerequisites
- Node.js **>= 20** (see `.nvmrc`; `nvm use` to match).
- npm (ships with Node).

## Install
```bash
npm install
```

## Run
There is **no runnable entry point / server yet** — the app is exercised through tests and
its in-process use-cases. To use it programmatically, wire the in-memory adapters:
```ts
import { InMemoryLinkRepository } from './src/adapters/in-memory/in-memory-link-repository.js';
import { PlaceholderKeyGenerator } from './src/adapters/in-memory/placeholder-key-generator.js';
import { makeCreateLink } from './src/app/create-link.js';
import { makeResolveLink } from './src/app/resolve-link.js';

const links = new InMemoryLinkRepository();
const keys  = new PlaceholderKeyGenerator();
const createLink  = makeCreateLink({ links, keys });
const resolveLink = makeResolveLink({ links });

const link = await createLink('https://example.com/long/path');
const back = await resolveLink(link.code.value); // → same URL
```

## Test
```bash
npm test          # vitest run (round-trip + error cases)
```

## Typecheck / lint / format
```bash
npm run typecheck # tsc --noEmit
npm run lint      # eslint .
npm run format    # prettier --write .
```

## Build
```bash
npm run build     # tsc -p tsconfig.build.json → dist/
```
`dist/` is gitignored. Output is currently a library build (no bundler/entrypoint).

## Env vars / secrets
None today. When cloud adapters land, expected names (values never committed): AWS region /
table name, or Azure connection settings. Document them here when introduced.

## Deploy
Not applicable yet. Planned path: serverless adapters → AWS (Lambda + DynamoDB) first,
ported to Azure (Functions + Cosmos DB).

## Observability
None yet. Will live in adapters (structured logs, metrics) — never in the domain.

## Teardown
Nothing provisioned, so nothing to tear down. Locally:
```bash
rm -rf node_modules dist coverage
```
> When cloud resources exist, add explicit, cost-guarded teardown steps here (delete tables,
> functions, and any pay-per-use resources) so no orphaned spend is left running.
