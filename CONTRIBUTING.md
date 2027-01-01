# Contributing

See [the codebase guide](CODEBASE.md) for the request flow, the format of lessons, and the production build.

| Folder | What it holds |
| --- | --- |
| `platform` | The server and the website: [Laravel for Rust](https://laravel.com/rust), PostgreSQL, Inertia, and React |
| `deploy` | The installer, the import of old data, and the scripts that pack a release |
| `infra/dev` | The private development site behind WireGuard |
| `docs` | Guides for the people who run this |

## Set up

Use Rust 1.99 or later, Node.js 24, and PostgreSQL.

```shell
cd platform
cp .env.example .env          # then set DATABASE_URL
npm ci
cargo run -- key:generate
cargo run -- migrate
cargo run -- db:seed demo     # local accounts, the classes, and something to look at
npm run dev                   # server, queue worker, scheduler, and Vite, all reloading by themselves
```

Open http://localhost:8000, and sign in as `sari@example.com` (a student), `raka@example.com` (a mentor), or `admin@example.com` with the password `password-lama`. The demo seeder requires `APP_ENV=local`. Emails are written to the log, together with the links in them.

While a change does not compile, the last working version keeps running. To work on the shared server instead, see [the private development site](infra/dev/README.md).

## Check

The [CI workflow](.github/workflows/ci.yml) runs the following checks for pull requests and pushes to `main`.

```shell
cd platform
cargo fmt --check
cargo clippy --all-targets -- --deny warnings
cargo test
npm run types:check
npm run check
npm test
```

Set `APP_ENV=testing`, a separate `APP_KEY`, and the `DATABASE_URL` of an empty test database in `platform/.env.testing` before running the Rust tests. The database user needs permission to create databases.

## Conventions

- **The code follows Laravel.** Handlers only have the actions `index`, `show`, `create`, `store`, `edit`, `update`, and `destroy`. Anything else becomes a handler of its own, such as `courses/enrollments`. The rules of the business are in `platform/src/actions`.
- **A refusal is an `ApiError`.** It sends people back to where they were, with a sentence that says what to do.
- **Every way into an account goes through `platform/src/actions/accounts.rs`**, so the campus rule holds for all of them.
- **Migrations only go forward.** Never edit one that is part of a release.
- **Tests describe what the app does.** There is one file for each feature in `platform/tests`. No test calls a real provider.
- **What a page gets is described in `platform/resources/js/lib/types.ts`.** Change it together with `platform/src/http/resources.rs`.
- **Interface text is Indonesian**, in the words of a friend: short, with "kamu".
- **Nothing spins.** Pages show their own outline while they load, and buttons say what they are doing.
- **Draw icons as original SVG** in `platform/resources/js/components/icons.tsx`. Keep them legible at 16 px in one color.
- **Comments** should explain the reason behind a decision.

## Release

1. Raise `version` in `platform/Cargo.toml`, and run `cargo check` so that `Cargo.lock` follows.
2. Describe the version in `CHANGELOG.md` under `## <version> - <date>`.
3. Merge it into `main`.

Once CI has passed, the release workflow builds the server, installs and upgrades it on a fresh machine, and only then makes the tag and the release. A version that is out already is left alone. A version with a hyphen, such as `1.1.0-beta.1`, becomes a prerelease.

The workflow needs no secrets.
