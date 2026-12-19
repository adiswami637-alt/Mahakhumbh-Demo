# VPS deployment

This deployment uses Docker Compose, PostgreSQL, and Caddy for automatic HTTPS.

## Requirements

- A Linux VPS with Docker Engine and the Docker Compose plugin
- A DNS name with an `A` record pointing at the VPS (and `AAAA` if IPv6 is enabled)
- Firewall access to ports 80/tcp, 443/tcp, and 443/udp
- Clerk API keys and a designated superadmin email

## Configure

From the project root:

1. Copy `deploy/vps/.env.example` to `.env`.
2. Generate a database password with `openssl rand -hex 32` and replace the example value.
3. Set `PUBLIC_DOMAIN` to the hostname only (for example `app.example.org`) and `PUBLIC_APP_URL` to its HTTPS URL.
4. Add the Clerk keys and matching `SUPERADMIN_EMAIL` / `VITE_SUPERADMIN_EMAIL` values. The publishable keys must match.
5. Restrict `.env` permissions with `chmod 600 .env`.
6. Point DNS to the VPS and allow the firewall ports above.

Do not commit `.env` or send secret values through chat.

## Start

Run these commands from the project root:

```sh
docker compose --env-file .env -f deploy/vps/compose.yaml build
docker compose --env-file .env -f deploy/vps/compose.yaml up -d db
docker compose --env-file .env -f deploy/vps/compose.yaml run --rm migrate
docker compose --env-file .env -f deploy/vps/compose.yaml up -d app caddy
```

In Clerk, set the superadmin user's public metadata to `{"role":"superadmin"}` and add the public site URL to the Clerk instance's allowed origins/redirect URLs.

Check `https://$PUBLIC_DOMAIN/api/healthz` and the home page after Caddy has issued a certificate. App and database ports are not published directly; only Caddy accepts public HTTP/HTTPS traffic.

## Backups

Run `bash deploy/vps/backup.sh` and schedule it with the host's cron or systemd timer. Backups are retained locally for 14 days; copy them to separate encrypted storage and periodically test a restore. A backup on the same VPS is not sufficient disaster recovery.

## Updates

After pulling a release, rebuild and restart the app. Apply new migrations before starting the new app version:

```sh
docker compose --env-file .env -f deploy/vps/compose.yaml build
docker compose --env-file .env -f deploy/vps/compose.yaml run --rm migrate
docker compose --env-file .env -f deploy/vps/compose.yaml up -d app caddy
```
