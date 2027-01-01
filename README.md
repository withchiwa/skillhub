<div align="center">

<img src="platform/public/icon.svg" width="88" alt="">

# SkillHub

**A learning app for university students in Indonesia.**

[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)
[![Release](../../actions/workflows/release.yml/badge.svg)](../../releases)

[Install](#install) · [Develop](#develop) · [Codebase](CODEBASE.md) · [Changelog](CHANGELOG.md)

</div>

- **Classes** with short interactive lessons. 26 are included.
- **Mentoring** in the hours that a mentor opens.
- **Skill swaps** between students.
- **Workshops** with a limited number of tickets.
- **Projects** that mentors grade, and a public portfolio.

Sign-up needs an email address of an Indonesian campus. This can be turned off. The interface is in Indonesian.

Built with Rust, [Laravel for Rust](https://laravel.com/rust), PostgreSQL, Inertia, and React.

## Install

You need an x86_64 Linux server with systemd and glibc 2.39 or later, such as Ubuntu 24.04 or Debian 13. Download the archive and `SHA256SUMS` from [Releases](../../releases), then run:

```sh
file=skill-hub-1.0.0-linux-x86_64
sha256sum --check --ignore-missing SHA256SUMS &&
  tar -xzf "$file.tar.gz" &&
  sudo "./$file/install.sh" https://skillhub.example.com
```

The [installation guide](docs/install.md) covers HTTPS, email, the first administrator, upgrades, and backups.

## Develop

You need Rust 1.99 or later, Node.js 24, and PostgreSQL.

```sh
cd platform
cp .env.example .env          # then set DATABASE_URL
npm ci
cargo run -- key:generate
cargo run -- migrate
cargo run -- db:seed demo
npm run dev
```

Open http://localhost:8000. The demo accounts and the checks are in [CONTRIBUTING.md](CONTRIBUTING.md).
