# Uniwave Go Freight development guide

## Local application

Use Node.js 24.x, npm, and a dedicated PostgreSQL development database. Install the locked dependencies with `npm ci`.

Use the [environment template](.env.example) to prepare an ignored `.env.local` with your development `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, and `NEXT_PUBLIC_AUTH_URL`. Use `http://localhost:3000` as the local origin. Keep credentials and integration settings out of Git. Use synthetic records and local storage for development.

Apply the database schema with `npm run db:migrate`. For this CLI command, supply the development database connection and the guard’s authorization and expected-target settings in the shell. The [environment template](.env.example) lists the setting names. For first-admin setup on a new development database, use `npm run bootstrap:first-admin` with development-only credentials and the command’s target checks. Start the app with `npm run dev` and open `http://localhost:3000`.

## Verification and maintenance

| Task                                               | Commands                                                               |
| -------------------------------------------------- | ---------------------------------------------------------------------- |
| Type checking, linting, and build                  | `npm run typecheck`, `npm run lint`, `npm run build`                   |
| Unit checks and watch mode                         | `npm test`, `npm run test:watch`                                       |
| Database-backed integration checks                 | `npm run test:integration`, `npm run test:all`                         |
| Browser and authenticated workflow checks          | `npm run test:e2e`, `npm run test:e2e:headed`, `npm run test:e2e:auth` |
| Dependency audit check                             | `npm run ci:security-audit`                                            |
| Migration generation and local database inspection | `npm run db:generate`, `npm run db:studio`                             |

Run database and authenticated browser checks against an isolated development database. The [package scripts](package.json) also include partner and service catalog import entry points for development fixtures. Use synthetic inputs for those imports.
