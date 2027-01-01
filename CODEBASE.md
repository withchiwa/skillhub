# SkillHub codebase

SkillHub is one Rust binary that runs as the web server, the queue worker, the scheduler, or a command-line tool. PostgreSQL holds the data, the sessions, the cache, and the queue. The server renders Inertia pages and serves the compiled React assets, so a production host needs no Node.js.

[Requests](#follow-a-request) · [Accounts](#accounts-and-roles) · [Lessons](#lessons) · [Interface](#the-interface) · [Tests](#verify-a-change) · [Production](#build-a-production-archive)

## Repository map

All paths in this guide are relative to [`platform/`](platform/) unless they start with a repository directory such as `deploy/`.

| Start here | What it owns |
| --- | --- |
| [`src/main.rs`](platform/src/main.rs) → [`src/app.rs`](platform/src/app.rs) | Boot, migrations, middleware, routes, the mail server, error handling, and the `/up` probe |
| [`src/routes/web.rs`](platform/src/routes/web.rs) → [`src/http/handlers/`](platform/src/http/handlers/) | Who may open what, validation, and the answer |
| [`src/actions/`](platform/src/actions/) → [`src/models/`](platform/src/models/) | The rules, the transactions, and the records |
| [`src/http/resources.rs`](platform/src/http/resources.rs) ↔ [`resources/js/lib/types.ts`](platform/resources/js/lib/types.ts) | The shape of what pages receive, on both sides |
| [`src/services/`](platform/src/services/) | The mail server and reCAPTCHA |
| [`src/console/`](platform/src/console/) | `admin:create`, `courses:install`, `legacy:import`, and the schedule |
| [`database/`](platform/database/) | Migrations, the demo seeder, and the classes that come with SkillHub |
| [`resources/js/`](platform/resources/js/) · [`resources/css/`](platform/resources/css/) · [`resources/views/`](platform/resources/views/) | React pages, styles, the public front page, and the emails |
| [`tests/`](platform/tests/) | One file for each feature |
| [`deploy/`](deploy/) | The installer, the systemd units, the import of old data, and the release scripts |

## Follow a request

Somebody sends their work for a project:

1. `POST /proyek/{project}/karya` passes `Authenticate`, `ensure_usable_account`, and the limit called `changes` in [`routes/web.rs`](platform/src/routes/web.rs).
2. [`submissions::store`](platform/src/http/handlers/submissions.rs) validates the form. Its messages end up next to the fields.
3. [`actions::submissions`](platform/src/actions/submissions.rs) checks the rules in a transaction and writes the notification for the mentor. What it refuses is an [`ApiError`](platform/src/support/api_error.rs).
4. `respond` sends the browser back to the page it came from, with the new data or with the sentence that explains the refusal.
5. [`record_changes`](platform/src/http/middleware/audit_trail.rs) writes down who changed what, without the contents.

In the browser, [`send`](platform/resources/js/lib/server.ts) does the same as a promise: it returns the new props, or throws a `Refusal` with the message for each field.

Files that students hand in are private. [`submissions::files`](platform/src/http/handlers/submissions/files.rs) checks who asks before it reads one from the disk or the bucket.

## Accounts and roles

- **Every way into an account** is in [`actions/accounts.rs`](platform/src/actions/accounts.rs): registration, sign-in links, Google, and new passwords. The campus rule is checked there, so a new way cannot forget it.
- **Links in emails** hold a random token, of which the database only keeps a digest. Opening a link changes nothing, because mail apps open links too. The button on the page uses it up.
- **Roles** are student, mentor, and admin. Mentors and admins choose how they come in, and the session remembers it. `use_as` switches the role when a page belongs to another one.
- **Campuses** come from [`resources/campuses.json`](platform/resources/campuses.json) until the scheduler has loaded a newer list. A list that looks broken is not used.
- **Passwords from before Laravel** are checked by [`support/legacy_password.rs`](platform/src/support/legacy_password.rs) and replaced when their owner signs in.

## Lessons

A lesson is text with a few marks: `---` starts a new screen, and `:::` opens a picture, something to play with, or a question. [`lib/lesson.ts`](platform/resources/js/lib/lesson.ts) describes and reads the format, and [`lib/answers.ts`](platform/resources/js/lib/answers.ts) checks the answers. Admins and mentors write the same format in the editor.

The classes that come with SkillHub are in [`database/courses/`](platform/database/courses/), one file each, with drawings in [`public/images/materi/`](platform/public/images/materi/). Add a new file to the list in [`actions/catalog.rs`](platform/src/actions/catalog.rs) as well. [`lesson.test.ts`](platform/resources/js/lib/lesson.test.ts) makes sure that every drawing exists and every question can be answered.

## The interface

- [`app.tsx`](platform/resources/js/app.tsx) starts Inertia. [`layouts/app.tsx`](platform/resources/js/layouts/app.tsx) holds the menus and stays while the pages in it change.
- **Movement** between pages uses view transitions, described in [`lib/motion.ts`](platform/resources/js/lib/motion.ts) and drawn in [`shell.css`](platform/resources/css/shell.css).
- **Waiting** shows the outline of the next page after a moment, from [`page-outline.tsx`](platform/resources/js/components/page-outline.tsx). Buttons say what they are doing.
- **The public front page** is [`views/welcome.html`](platform/resources/views/welcome.html) with its own small script, so it opens without React.
- **Without a connection**, [`public/sw.js`](platform/public/sw.js) shows [`offline.html`](platform/public/offline.html). Nothing else is kept on the device.

## Verify a change

Follow [the setup](CONTRIBUTING.md#set-up) first. Run from `platform/`:

```sh
cargo test --test meetings           # one feature
cargo test --no-fail-fast            # everything
npm test && npm run types:check && npm run check
```

Each test gets a database of its own. Emails, files, and calls to other servers are faked, see the files in [`tests/`](platform/tests/).

## Build a production archive

Use a Linux x86_64 checkout with Rust and Node.js 24. The [release workflow](.github/workflows/release.yml) builds on Ubuntu 24.04 to keep the glibc requirement compatible with production hosts.

```sh
export CARGO_TARGET_DIR="$PWD/platform/target"
(cd platform && npm ci --no-audit --fund=false && npm run build && cargo build --release --locked)
deploy/package.sh
```

[`deploy/package.sh`](deploy/package.sh) writes `dist/skill-hub-<version>-linux-x86_64.tar.gz` with the program, the assets, the views, the installer, the import, and the units. Its `README.md` is [the installation guide](docs/install.md).

Use [`deploy/try.sh`](deploy/try.sh) only on a machine that is thrown away. It installs into `/opt/skill-hub`, adds the classes, and upgrades the installation again. The release workflow does this before it publishes anything.
