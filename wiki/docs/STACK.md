# Stack

Versions reflect `package.json` / `.nvmrc` / `tsconfig` at the time of writing. The cloud
rows are **planned**, not yet in the repo.

| Layer | Choice | Version | Why |
|---|---|---|---|
| Language | TypeScript | ^5.5.4 | Static types guard the domain invariants; great DX. |
| Runtime | Node.js | >=20 (`.nvmrc`) | LTS; native WHATWG `URL`, ESM, top-level await. |
| Module system | ESM (`"type": "module"`) | — | Modern, matches Node 20; `.js` extensions in TS imports. |
| Test runner | Vitest | ^2.0.5 | Fast, ESM-native, Jest-like API; no extra config. |
| Lint | ESLint + typescript-eslint | ^9.9.0 / ^8.2.0 | Flat config (`eslint.config.js`); type-aware rules. |
| Format | Prettier | ^3.3.3 | Consistent style; `eslint-config-prettier` avoids clashes. |
| Build | `tsc` | ^5.5.4 | Emits to `dist/` via `tsconfig.build.json`. |
| Types | @types/node | ^20.14.0 | Node typings for the runtime APIs in use. |
| Persistence | In-memory `Map` | — | Walking-skeleton adapter; no external store yet. |
| **Storage (planned)** | DynamoDB (AWS) → Cosmos DB (Azure) | — | Behind `LinkRepository` port; lead/port portability. |
| **Compute (planned)** | AWS Lambda → Azure Functions | — | Serverless adapters over the same use-cases. |
| **Key gen (planned)** | Pooled Key Generation Service | — | Replaces the placeholder counter behind `KeyGenerator`. |

## Scripts (`package.json`)
- `build` — `tsc -p tsconfig.build.json` → `dist/`
- `typecheck` — `tsc --noEmit -p tsconfig.json`
- `test` — `vitest run`
- `lint` — `eslint .`
- `format` — `prettier --write .`

## Notable conventions
- **No external runtime dependencies** — only `devDependencies`. The domain leans on
  built-ins (WHATWG `URL`) to stay cloud-agnostic.
- TS source imports use explicit `.js` extensions (NodeNext ESM resolution).
