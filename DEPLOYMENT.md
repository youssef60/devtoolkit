# Local VM deployment

This setup is intended for learning on a private Ubuntu VM. It runs the Angular frontend, NestJS API, Keycloak, and the Keycloak PostgreSQL database with Docker Compose.

## 1. Prepare the VM

```bash
sudo apt update
sudo apt install -y git
git clone https://github.com/youssef60/devtoolkit.git
cd devtoolkit
git checkout main
git pull origin main
cp .env.deploy.example .env.deploy
nano .env.deploy
```

Set `PUBLIC_HOST` to the VM's current LAN address and set `PUBLIC_KEYCLOAK_URL` to that same address on port `8082`. The current VM address is `192.168.3.83`. Replace both example passwords. Do not commit `.env.deploy`.

## 2. Start the stack

```bash
docker compose --env-file .env.deploy -f docker-compose.deploy.yml up -d --build
docker compose --env-file .env.deploy -f docker-compose.deploy.yml ps
```

View logs if a container is not healthy:

```bash
docker compose --env-file .env.deploy -f docker-compose.deploy.yml logs -f keycloak
docker compose --env-file .env.deploy -f docker-compose.deploy.yml logs -f api
```

The application is available at:

```text
Frontend: http://192.168.3.83
API health: http://192.168.3.83/api/health
Keycloak: http://192.168.3.83:8082
```

## 3. Configure Keycloak

Open `http://192.168.3.83:8082`, sign in with the credentials from `.env.deploy`, and configure the `devtoolkit` realm.

Create these clients:

- `devtoolkit-web`: public client, Standard flow enabled, PKCE with `S256`.
- `devtoolkit-api`: confidential or bearer-only client used as the access-token audience.

For `devtoolkit-web`, use these development VM settings:

```text
Valid redirect URIs: http://192.168.3.83/*
Web origins:         http://192.168.3.83
```

Keep the audience mapper on `devtoolkit-web`:

```text
Mapper type:            Audience
Included client audience: devtoolkit-api
Add to access token:    On
```

Create realm roles named `ADMIN` and `USER`, then assign them to test users.

## 4. Test the stack

```bash
curl http://192.168.3.83/api/health
```

Open the frontend in a browser:

```text
http://192.168.3.83
```

Log in through Keycloak and test the dashboard, JSON Formatter, Log Analyzer, SQL Assistant, and JWT Decoder.

## Useful commands

```bash
docker compose --env-file .env.deploy -f docker-compose.deploy.yml stop
docker compose --env-file .env.deploy -f docker-compose.deploy.yml start
docker compose --env-file .env.deploy -f docker-compose.deploy.yml down
docker compose --env-file .env.deploy -f docker-compose.deploy.yml up -d --build
```

`down` removes containers but keeps the named PostgreSQL volume. Do not use `down -v` unless you intentionally want to delete the Keycloak database.

## Current learning limitation

Keycloak uses `start-dev` and HTTP because this VM is a private learning environment. Before exposing it to the internet, add a domain, HTTPS reverse proxy, backups, stronger secret management, and run Keycloak in production mode.
