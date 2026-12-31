# Dockerfile cheatsheet

Templates in this folder: `Dockerfile.one-stage`, `Dockerfile.two-stage`, `dockerignore.example`.

## Instructions

| Instruction               | What it does                                                     |
| ------------------------- | ---------------------------------------------------------------- |
| `FROM node:24-alpine`     | Base image: small Linux with Node 24. Each `FROM` starts a stage |
| `FROM … AS builder`       | Same, and names the stage                                        |
| `WORKDIR /app`            | Creates `/app` and makes it the current folder                   |
| `COPY source destination` | Copies files into the image                                      |
| `RUN command`             | Runs once, while the image is built                              |
| `ENV NODE_ENV=production` | Sets a variable for every line after it and for the running app  |
| `USER node`               | Runs everything after it without root rights                     |
| `CMD ["node", "build"]`   | Runs every time the container starts                             |

## COPY

The last path is the destination, everything before it is a source.

| Line                                            | From                      | To                  |
| ----------------------------------------------- | ------------------------- | ------------------- |
| `COPY package.json package-lock.json .npmrc ./` | 3 files in the repo       | `/app/`             |
| `COPY . .`                                      | repo, minus .dockerignore | `/app/`             |
| `COPY --from=builder /app/build ./build`        | stage `builder`           | `/app/build/`       |
| `COPY --from=builder /app/package.json ./`      | stage `builder`           | `/app/package.json` |
| `COPY --from=builder /app/drizzle ./drizzle`    | stage `builder`           | `/app/drizzle/`     |

- `--from=` picks the **stage**, the path after it picks the **folder**.
- Copying a folder copies its **contents**, so name the target: `./build`, not `./`.
- `.` as a source is the repo root. With `--from` it is `/` of that stage, so write `/app/…`.
- `.` as a destination is the `WORKDIR`.
- End the destination with `/` when copying files into a folder.

## Order matters

1. Package files, then `npm ci`, then the rest: Docker reuses the install until the package files change.
2. `ENV NODE_ENV=production` goes **after** the build. Before `npm ci` it would skip `devDependencies`, and the build would fail.

## One stage or two

|                            | One stage               | Two stages                           |
| -------------------------- | ----------------------- | ------------------------------------ |
| Final image contains       | source, packages, build | `build/`, `drizzle/`, `package.json` |
| Size                       | larger                  | smaller                              |
| Needs all packages bundled | no                      | yes, else `ERR_MODULE_NOT_FOUND`     |
| Build time and memory      | about the same          | about the same                       |

Start with one stage. Switch once it deploys fine.

## Packages

- `devDependencies`: bundled into `build/`. `dependencies`: loaded from `node_modules` at runtime.
- `npm ci` installs exactly the lockfile and never changes it: use it in Docker.
- `npm install <package>` updates `package.json` and the lockfile: use it while developing, commit both.

## Coolify

- Build pack Dockerfile, port `3000`. Health check: path `/`, port `3000`.
- Build **and** runtime, with **Build Secrets** on: `DATABASE_URL`, `ORIGIN` (no `/` at the end), `BETTER_AUTH_SECRET`, `RESEND_API_KEY`. The build fails if one is missing.
- `DATABASE_URL` is the database's internal URL. The app and the database must be on the same server.

## Database changes

1. Edit `src/lib/server/db/schema.ts`.
2. `npm run db:generate` writes a SQL file into `drizzle/`. Read it.
3. Commit it with the schema. Never edit or delete a migration that was already deployed.
4. On start, `init` in `src/hooks.server.ts` runs the files the database does not have yet. They are recorded in `drizzle.__drizzle_migrations`.

Do not use `drizzle-kit push` any more: it changes the database without recording it.
