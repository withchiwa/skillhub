# Installing SkillHub

## What you need

- An x86_64 Linux server with systemd and glibc 2.39 or later. Ubuntu 24.04 and Debian 13 meet these requirements.
- A domain pointing at the server.
- An email account. Registration, sign-in links, and new passwords depend on it.

## Install

Download the Linux archive and `SHA256SUMS` from the same release into an empty directory. Replace the version and the domain in this example, and run the commands from that directory.

```sh
file=skill-hub-1.0.0-linux-x86_64
sha256sum --check --ignore-missing SHA256SUMS &&
  tar -xzf "$file.tar.gz" &&
  sudo "./$file/install.sh" https://skillhub.example.com
```

The installer sets up a system user, puts the application in `/opt/skill-hub`, and writes a new `.env`. It installs missing dependencies through APT, makes a local PostgreSQL database called `skillhub_web`, runs the migrations, and starts [three systemd services](#services). It checks `/up` before reporting success.

To supply your own values on the first installation, pass them after `sudo` and before the installer path.

| Variable | Meaning |
| --- | --- |
| `APP_KEY` | The original key, when an existing database is restored. A fresh installation makes one. |
| `DATABASE_URL` | An existing PostgreSQL database, such as `postgres://user:password@host/database`. Its user needs permission to run the migrations. |
| `PORT` | The local port for the reverse proxy. The default is 8000. |

## After installing

1. Configure [HTTPS](#https).
2. Edit `/opt/skill-hub/.env`: enter the mail server and the sender, and set `MAIL_MAILER=smtp`. Until then, emails only go to the log. Restart afterwards.

   ```sh
   sudo systemctl restart skill-hub
   ```

3. If there is an older SkillHub, [move its data](#move-from-the-version-before-laravel) now, and skip the next two steps.
4. Create the first administrator. The command asks for an email address, a name, and a password.

   ```sh
   sudo sh -c 'cd /opt/skill-hub && runuser -u skill-hub -- ./skill-hub admin:create'
   ```

5. Add the 26 classes that come with SkillHub. They belong to the first mentor, or to the administrator when there is no mentor yet. `--mentor` chooses somebody else.

   ```sh
   sudo sh -c 'cd /opt/skill-hub && runuser -u skill-hub -- ./skill-hub courses:install'
   ```

   The command can run again after an upgrade. It adds what is missing and leaves the rest alone. `--renew` also replaces the texts of classes that are there.

## Move from the version before Laravel

The new version uses its own folder, database, and port, so both can be on one server while you check the result. The import only works while nobody has an account in the new one.

1. Stop the old services, so that nothing changes any more.
2. Import the data. The script only reads the old database.

   ```sh
   sudo OLD_DATABASE_URL=postgres://user:password@127.0.0.1/skill_hub "./$file/import.sh" /opt/skill-hub
   ```

3. Copy the files that students handed in from the old bucket into `/opt/skill-hub/storage/app/private/submissions`, or into `submissions/` of the new bucket, under the same names. Give the local ones to the user `skill-hub`.
4. Point the proxy at the new server.

Passwords keep working. Everybody signs in again once, because sessions are not copied.

## HTTPS

The server listens on `127.0.0.1:8000` only, so it needs a reverse proxy or a tunnel on the same machine. The proxy has to accept uploads of 16 MB.

With [Caddy](https://caddyserver.com/docs/install), which gets the certificate by itself, `/etc/caddy/Caddyfile` is this:

```caddyfile
skillhub.example.com {
    reverse_proxy 127.0.0.1:8000
}
```

With nginx:

```nginx
location / {
    proxy_pass http://127.0.0.1:8000;
    proxy_http_version 1.1;
    client_max_body_size 16m;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

With a [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/), point its public hostname at `http://127.0.0.1:8000`.

Limits count per visitor. The server gets the address of a visitor from the proxies in `TRUSTED_PROXIES`, which is `127.0.0.1,::1` by default. Name every other proxy on the way as well, as an address or a network. **Otherwise all visitors count as one, and a single one can use up the limits of everybody.**

## Services

| Service | Purpose |
| --- | --- |
| `skill-hub` | The website. Restarting it restarts the others too. |
| `skill-hub-worker` | Sends emails. |
| `skill-hub-scheduler` | Removes used links every hour, and renews the list of campuses every day. |

## Settings

The settings are in `/opt/skill-hub/.env`. Run `sudo systemctl restart skill-hub` after changing the file.

| Name | What it does |
| --- | --- |
| `APP_URL` | The public address. Links in emails use it. |
| `APP_KEY` | Encrypts the cookies. A new key signs everybody out. |
| `DATABASE_URL` | The PostgreSQL database. |
| `SERVER_HOST`, `SERVER_PORT` | Where the server listens. |
| `TRUSTED_PROXIES` | Every proxy between the visitor and the server, see [HTTPS](#https). |
| `SESSION_LIFETIME` | How many minutes somebody stays signed in without a visit. |
| `MAIL_MAILER` | `smtp` sends through the server below. `log` only writes emails to the log. |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | The mail server. Port 465 is encrypted from the start. Any other port has to offer STARTTLS. |
| `MAIL_TLS_NAME` | The name on the certificate of the mail server, when it is not `MAIL_HOST`. |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | The sender of all emails. |
| `MAIL_IMAGE_URL` | The public folder with the pictures of the emails. |
| `CAMPUS_EMAIL_REQUIRED` | `true` lets only addresses of Indonesian campuses register. |
| `CAMPUS_DIRECTORY_URL` | Where the list of campuses comes from, in the format of Hipolabs. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Signing in with Google. Register `/auth/google/callback` as the callback address. |
| `RECAPTCHA_SITE_KEY`, `RECAPTCHA_SECRET_KEY` | The invisible reCAPTCHA v2 on public forms. Without both keys there is none. |
| `FILESYSTEM_DISK` | `local` keeps what students hand in on the server. `s3` keeps it in a private bucket. |
| `AWS_BUCKET`, `AWS_DEFAULT_REGION`, `AWS_ENDPOINT`, `AWS_USE_PATH_STYLE_ENDPOINT`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | The bucket. It needs no public access, because the server checks who may open a file. |
| `LOG_LEVEL` | `error`, `warn`, `info`, or `debug`. |

## Backups

Keep copies off the server and test a restore on a separate machine.

- **PostgreSQL** holds accounts, classes, and everything people wrote. For the default database, run `sudo -u postgres pg_dump -Fc skillhub_web > skillhub.dump` from a protected directory.
- **`/opt/skill-hub/storage/app/private`** holds the files that students handed in, unless they are in a bucket.
- **`/opt/skill-hub/.env`** holds the key and the passwords.

## Upgrade

Take a backup first. Verify and unpack the new release as described under [Install](#install), then run the new installer without the address.

```sh
sudo "./$file/install.sh"
```

It keeps `.env`, replaces the program, the assets, and the systemd units, and runs the migrations. For the default database it also writes `/opt/skill-hub/before-upgrade.sql.gz`, replacing the previous copy. Keep changes to the units in drop-in files.

## When something is wrong

```shell
systemctl status 'skill-hub*'
journalctl -u 'skill-hub*' -n 100
curl -i http://127.0.0.1:8000/up
```

- **Nobody gets an email.** Look at the log of `skill-hub-worker`, and check that `MAIL_MAILER` is `smtp`.
- **A campus is missing from the list.** The list comes from `CAMPUS_DIRECTORY_URL`. `skill-hub-scheduler` renews it once a day and keeps the last good one.
- **Everybody is asked to wait.** Check `TRUSTED_PROXIES`.

## Remove it

```shell
sudo systemctl disable --now skill-hub skill-hub-worker skill-hub-scheduler
sudo rm /etc/systemd/system/skill-hub*.service
```

The program and its settings stay in `/opt/skill-hub`, and the data in the `skillhub_web` database, until you delete them.
