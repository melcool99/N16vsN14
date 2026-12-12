# Next.js 14.2.35 to 16.5.0 visual lab

Interactive Next.js `16.5.0` learning workbench that shows every major shift from Next.js `14.2.35` visually with request flow diagrams, clickable live playgrounds, side-by-side code diffs, decision cards, and gotcha tiles.

## Start in one command

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Use the left sidebar to jump between all eight labs.

## Scripts

- `pnpm dev` starts the Next.js `16.5.0` Turbopack dev server on port `3000`.
- `pnpm typecheck` runs strict TypeScript checks with `typedRoutes: true`.
- `pnpm build` builds the production app with Cache Components, Partial Prefetching, React Compiler, and `proxy.ts`.
- `pnpm analyze` generates a production bundle report with `next build --analyze`.
- `pnpm verify` boots the production build and verifies all eight labs and API routes over HTTP.

## Eight interactive labs

Every lab renders four visual panels in order: mental model flow diagram (`14.2.35` compared with `16.5.0`), live `16.5.0` playground, toggleable side-by-side or stacked code diff, and compact use-case and gotcha tiles.

| Lab | Visual shift | Route |
| --- | --- | --- |
| Async request APIs | `Sync -> Async` | `/examples/async-request-apis/demo-item?view=detailed` |
| `use cache` and tags | `Implicit -> Explicit` | `/examples/caching` |
| `proxy.ts` vs `middleware.ts` | `Edge -> Node.js` | `/examples/proxy-vs-middleware` |
| `next/form` and Actions | `Reload -> Client Nav` | `/examples/forms` |
| `after()` and `connection()` | `Blocking -> Post-send` | `/examples/after-and-connection` |
| `401` and `403` interrupts | `200 UI -> 401/403` | `/examples/auth-interrupts?role=admin` |
| `ensureStatic` and `Link` | `Whole -> Shell Guard` | `/examples/navigation` |
| Turbopack and Compiler | `Webpack -> Turbo` | `/examples/tooling` |

## Optional reference docs

If you want deeper lookup tables beyond the visual UI, check these files.

- [Changes matrix](docs/changes-matrix.md)
- [Architecture and migration](docs/architecture-and-migration.md)
- [Use cases](docs/use-cases.md)
- [Gotchas catalog](docs/gotchas.md)
