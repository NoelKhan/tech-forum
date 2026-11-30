# TechForum

A community forum for gamers, developers and tinkerers: a Turborepo monorepo with a Next.js
web app, an Expo mobile app, a tRPC API and a Prisma/PostgreSQL schema.

It is a work in progress. The API is further along than the screens on top of it.

## What works today

| Part                         | State                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| API (`packages/api`)         | tRPC routers for categories, threads, posts, comments, voting, bookmarks, profiles, follow/block, notifications and direct messages         |
| Sign-in (`apps/web`)         | NextAuth with Google, GitHub or Discord, or email and password; the seed adds `demo@techforum.dev` / `techforum-demo` (no sign-up page yet) |
| Web pages on the API         | Thread list, thread view (reply, vote, bookmark), new thread, search, settings                                                              |
| Web pages not on the API yet | Home, profile and notifications are static; messages and admin show sample data                                                             |
| Mobile (`apps/mobile`)       | Screen layouts only, not connected to the API                                                                                               |

The database schema also models tags, attachments, reports, moderation logs and achievements,
which have no API yet. There are no automated tests yet; CI runs type checks, lint and builds.

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Radix UI, tRPC 11, TanStack Query 5,
Zustand, Zod, NextAuth.js, Prisma, PostgreSQL, React Native (Expo, on React 18), Turborepo.

## Project structure

```
tech-forum/
├── apps/
│   ├── web/              # Next.js web application
│   └── mobile/           # React Native (Expo) app
├── packages/
│   ├── api/              # tRPC routers
│   └── db/               # Prisma schema, client and seed
└── docs/                 # Design and reference notes
```

## Run it

You need Node.js 18+ and Docker (or your own PostgreSQL).

```bash
npm install
```

```bash
docker compose up -d
```

```bash
cp packages/db/.env.example packages/db/.env && cp apps/web/.env.example apps/web/.env.local
```

```bash
npm run db:push && npm run db:seed
```

```bash
npm run dev:web
```

The web app is at http://localhost:3000. `npm run dev:mobile` starts the Expo app.
OAuth buttons work once you add provider keys to `apps/web/.env.local`.

## Checks

```bash
npm run typecheck && npm run lint && npm run build
```

## Documentation

The files in `docs/` describe the intended design, so they include parts that aren't built yet.

- [Architecture](docs/ARCHITECTURE.md)
- [API](docs/API.md)
- [Development](docs/DEVELOPMENT.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Contributing](CONTRIBUTING.md)

## License

[MIT](LICENSE)
