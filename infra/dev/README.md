# The private development site

`https://dev.skillhub.id` runs the working tree of `/root/skill-hub` on the shared server, behind WireGuard. Public DNS knows nothing about it.

| Part | Where it is |
| --- | --- |
| The app, queue worker, scheduler, and Vite | `skill-hub-dev.service`, from [skill-hub-dev.service](skill-hub-dev.service) |
| Ports | 8124 for the app and 5199 for Vite, only on 127.0.0.1 |
| Site | `/etc/nginx/conf.d/skillhub-dev.conf`, from [nginx.conf](nginx.conf), and `/etc/nginx/skillhub-dev/app-proxy.conf`, from [app-proxy.conf](app-proxy.conf) |
| Names | `dev.skillhub.id` in `/etc/dnsmasq.d/skillhub-dev.conf`, `vite.dev.skillhub.id` in `/etc/hosts` |
| Certificate | `/etc/skillhub-dev/tls`, signed by `/etc/skillhub-dev/ca.crt` |
| Tunnel | `wg-quick@skillhub-dev.service`, `10.77.4.1/24` |
| Settings | `platform/.env`, which is never committed |
| Data | The PostgreSQL database `skillhub_app` |

## Work on it

The service builds and reloads by itself. A change that does not compile leaves the last working version running.

```sh
journalctl -fu skill-hub-dev          # the builds, the server, and the emails when MAIL_MAILER=log
systemctl restart skill-hub-dev       # after changing package.json or vite.config.ts
```

## Connect a device

1. Make a WireGuard key pair for the device, and add it to `/etc/wireguard/skillhub-dev.conf` with a free address from `10.77.4.0/24`. Apply it with `wg syncconf skillhub-dev <(wg-quick strip skillhub-dev)`. Use one profile for each device, and keep it out of the repository.
2. Set `10.77.4.1` as its DNS server.
3. Trust `/etc/skillhub-dev/ca.crt` on the device. On macOS, import it in Keychain Access and enable trust for SSL. Never copy `ca.key` anywhere.

## Repair it

```sh
install -m 644 infra/dev/skill-hub-dev.service /etc/systemd/system/
install -m 644 infra/dev/nginx.conf /etc/nginx/conf.d/skillhub-dev.conf
install -m 644 infra/dev/app-proxy.conf /etc/nginx/skillhub-dev/
systemctl daemon-reload && systemctl enable --now skill-hub-dev
nginx -t && systemctl reload nginx
```

[certificate.sh](certificate.sh) makes a new certificate before the old one ends, in about a year. `systemctl reload dnsmasq` reads `/etc/hosts` again.
