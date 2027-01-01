# Changelog

What changed in each version. The numbers follow [semantic versioning](https://semver.org).

## 1.0.0 - 2027-01-01

The first release on Laravel for Rust. It replaces the Go services, the two Next.js sites, and Redis with one program and PostgreSQL.

- Mentors work at `/studio` and administrators at `/admin`, without `/staff` in front.
- `install.sh` installs and upgrades a server.
- `import.sh` copies the data of the Go version. Passwords keep working, and everybody signs in again once.
- Settings moved from `config.yml` to `.env`.
