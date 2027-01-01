# 🎩 MinisButler

The butler of MiniHub, my homelab. It watches my machines, keeps their history, alerts me on Discord, and lets me check on things and restart services from Discord or a browser. It replaces minilab-helper, the Discord bot I wrote twice before (in TypeScript, then in Gleam).

![The dashboard's overview: MiniLab's panel and the journal](docs/screenshots/overview.png)

## What this is

- **One Node app, three parts.** A Core collects data from the machines, stores it in MariaDB and raises events. A web dashboard and a Discord bot sit on top of it, as plugins running in the same process.
- **Built for MiniHub, not a turnkey product.** It watches [MiniLab](https://github.com/TitaniumTygerr/minilab), a ThinkCentre running my services with Docker Compose, [MiniGate](https://github.com/TitaniumTygerr/minigate), a Raspberry Pi 4 running the network layer (VPN, DNS, reverse proxy), and MiniCraft, my 3D-printer server (Klipper, Moonraker, Mainsail). Machines are declared in code. Read it, take what's useful, adapt the rest (see [Adapting it](#adapting-it)).
- **Services are found, not listed.** Any container with a `minilab.service` label is followed. Adding a service to MiniLab or MiniGate needs no change here.
- **It remembers.** Metrics are kept for 30 days and events for 90, so a crash at 3 a.m. can be looked at the next morning.
- **Private.** The dashboard is served behind MiniGate's VPN and reverse proxy, and you sign in with Discord. Docker is reached through a socket proxy that only allows the calls MinisButler needs.
- **Deployed on push.** Every push to `main` rebuilds and restarts it on MiniLab, without giving the GitHub runner access to Docker.
- **In French.** The dashboard, the bot and the alerts speak French. The code and this README are in English.

The project is maintained. Questions are welcome in [GitHub issues](https://github.com/TitaniumTygerr/minisbutler/issues).

## Why

I want to know what's going on with my machines without having to go and look: be told when something breaks, see what led to it, and fix it from my phone or a browser.

MiniHub keeps growing. MiniCraft joined, then MiniGate took over the network layer, and one day friends on the VPN should be able to see whether their game server is up. So MinisButler is built around machines rather than one Pi, and around roles rather than a single owner.

It also keeps track of when each person on the VPN connects. That's data about my friends, and I don't want to be the only one who can see it: everyone should have access to what's stored about them. Until that's built, the [list of what it stores](#what-it-stores-about-people) is here.

## How it works

```mermaid
flowchart LR
    subgraph sources["Sources"]
        docker["Docker<br/>through the socket proxy"]
        hostfiles["Host files<br/>/proc, /sys, disks"]
        wg["WireGuard<br/>wg show"]
        backup["Backup report"]
        moonraker["Moonraker<br/>on MiniCraft"]
    end

    subgraph app["MinisButler · one Node process"]
        core["Core<br/>monitoring · metrics · events · users"]
        web["Web plugin<br/>dashboard"]
        bot["Discord plugin<br/>bot"]
    end

    db[("MariaDB")]
    browser["Browser<br/>through the VPN"]
    discord["Discord"]

    sources --> core
    core <--> db
    core --> web --> browser
    core --> bot <--> discord
```

- **The Core** reads each machine once a minute and keeps that snapshot, the only one both plugins read. It stores metrics and events in MariaDB, and publishes every event on an in-process bus.
- **The web plugin** renders pages on the server and refreshes them with htmx.
- **The Discord plugin** answers slash commands and turns events into DMs.

Both plugins call the Core directly, as functions, without HTTP. The Core doesn't know the plugins exist, and a plugin never imports the other one.

MinisButler runs on MiniLab, and reads MiniLab's host files from its own container. MiniGate is another machine: MinisButler reaches its Docker through MiniGate's socket proxy, over the LAN, and reads the same files with `docker exec` in a probe container there (see [On MiniGate](#on-minigate)).

### What it watches

| What                 | Every           | Alerts                                                                           |
| -------------------- | --------------- | -------------------------------------------------------------------------------- |
| Services             | 1 min           | Stopped, back up, `unhealthy`, back to `healthy`, crash loop (3 restarts).       |
| Host resources       | 1 min           | Disk at 80 %, then back under 75 %.                                              |
| WireGuard peers      | 15 s            | Connected, and disconnected after 5 min without a handshake.                     |
| Printer (Moonraker)  | 1 min           | —                                                                                |
| Backup report        | 5 min           | A summary of each nightly backup, held back while a reboot is pending (6 h max). |
| Reboot marker        | 5 min           | The monthly reboot is coming (once, before the reboot).                          |
| Docker               | on every read   | Unreachable, then back (one alert per change, not one per read).                 |

**Metrics**: CPU, RAM and temperature of the host, disk usage, and CPU and RAM of each service. Raw readings, one per minute, are kept 48 hours. Averages, minimums and maximums per 5-minute slice are kept 30 days.

**Last VPN connection**: the last handshake of each peer is stored with no time limit, so it survives restarts of WireGuard and of MinisButler.

## What it stores about people

Most of what MinisButler keeps is about machines. This part is about the people who use MiniHub:

- **VPN connections.** Each time a peer connects or disconnects, the journal records the peer's name and the time. The journal is kept 90 days.
- **Last VPN connection.** The time of each peer's last handshake, kept with no time limit.
- **Dashboard accounts.** Signing in saves your Discord id, username, display name and avatar, your role, and the dates of your first and last sign-in.

From WireGuard, MinisButler only reads the time of each peer's last handshake: no IP addresses, no traffic. Requests to the dashboard aren't logged.

For now, only the owner and admins can see this. Letting everyone see their own data is on the [roadmap](#roadmap).

## The dashboard

- **Overview**: one panel per machine, refreshed every minute from the Core's latest snapshot. Host resources and disks, services grouped by category with start, stop and restart buttons, VPN peers, and the printer's state. A journal of recent events sits below.
- **Metrics**: charts over 6 hours, 24 hours, 7 days or 30 days, for the host and for each service.
- **Sign-in with Discord**, asking for the `identify` scope only. The session lives in an encrypted cookie for 30 days.

Pages are rendered on the server with Preact. The only JavaScript in the browser is htmx. The layout works on phones and tablets.

![The metrics page: MiniLab's charts over 24 hours, and its services](docs/screenshots/metrics.png)

<p align="center">
  <img src="docs/screenshots/mobile-overview.png" alt="The overview on a phone" width="300">
  <img src="docs/screenshots/mobile-menu.png" alt="The metrics on a phone, with the menu open" width="300">
</p>

## The Discord bot

| Command                       | What it does                                                        |
| ----------------------------- | ------------------------------------------------------------------- |
| `/overview`                   | Services, resources, VPN and printer in one go                      |
| `/status`                     | State and health of every service, by category                      |
| `/resources`                  | CPU, RAM and temperature of each machine and its services           |
| `/start`, `/stop`, `/restart` | Control a service, picked from an autocompleted list                |
| `/vpn`                        | Connected WireGuard peers                                           |
| `/minicraft`                  | State of the 3D printer: Klipper, Mainsail, webcam, CPU and storage |

Replies are only visible to the person who asked. `/start` only suggests stopped services, `/stop` only running ones, and only services labeled `minilab.controllable=true` show up.

<p align="center">
  <img src="docs/screenshots/discord-overview.png" alt="The reply to /overview for MiniLab" width="400">
  <img src="docs/screenshots/discord-control.png" alt="Jellyfin started then stopped from Discord, with the replies and the alerts" width="400">
</p>

It also sends DMs on its own: when MinisButler starts, when a service stops, changes health or keeps restarting, when a service is controlled from Discord or the dashboard, when a disk fills up, when a VPN peer connects or disconnects, when Docker stops answering, and after each nightly backup.

![Alerts: MinisButler started, a service stopped, a VPN peer disconnected](docs/screenshots/discord-alerts.png)

## Roles

| Role  | Can                                                                           |
| ----- | ----------------------------------------------------------------------------- |
| Owner | Everything, and receives the alerts. It's the account in `DISCORD_OWNER_ID`.  |
| Admin | See the status, the VPN and the metrics, and control services.                |
| Guest | Nothing yet.                                                                  |

Anyone who signs in to the dashboard is saved as a guest. For now, promoting someone means setting `users.role` in the database. The permissions of each role are in [src/dictionaries/permissions](src/dictionaries/permissions).

## Getting started

### Requirements

- A machine running Docker Compose. MiniLab is a ThinkCentre M720q, and the image builds for x86 as well as arm64.
- A MariaDB server.
- A Docker socket proxy in front of Docker. MiniLab uses [wollomatic/socket-proxy](https://github.com/wollomatic/socket-proxy).
- A reverse proxy for HTTPS, and ideally a VPN in front of it. MinisButler serves plain HTTP on port 9000.
- A [Discord application](https://discord.com/developers/applications).

### 1. The database

In MariaDB:

```sql
CREATE DATABASE minisbutler CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'minisbutler'@'%' IDENTIFIED BY 'a-password';
GRANT ALL PRIVILEGES ON minisbutler.* TO 'minisbutler'@'%';
```

The tables are created at startup, by the migrations in [src/managers/database/migrations](src/managers/database/migrations).

### 2. The Discord application

In the developer portal:

- **OAuth2 → Redirects**: add `${PUBLIC_URL}/auth/discord/callback`.
- **Bot**: copy the token. No privileged intent is needed.
- **Installation**: tick "User Install", then open the install link and add the app to your account. This lets the bot DM you without sharing a server with you. If the logs show "DM impossible" with error 50278, add the bot to a server you're in instead.

Use a dedicated application: two bots on the same application would fight over the slash commands.

### 3. The service

On MiniLab, the service is defined like this:

```yaml
minisbutler:
  build:
    context: /mnt/ssd/deploy/sources/minisbutler
  container_name: minisbutler
  env_file:
    - ./environments/common.env
    - ./environments/interface/minisbutler.env
  volumes:
    # Host resources, read under MINILAB_HOST_ROOT (/host)
    - /proc/stat:/host/proc/stat:ro
    - /proc/meminfo:/host/proc/meminfo:ro
    - /sys/class/thermal/thermal_zone0/temp:/host/sys/class/thermal/thermal_zone0/temp:ro
    # One folder from each watched disk (MINILAB_DISKS)
    - /var/lib/minilab/system-probe:/host/system:ro
    # Backup report and reboot marker (this folder also stands for the SSD)
    - /mnt/ssd/backup-report:/host/backup-report:ro
    - /mnt/ssd/reboot:/host/reboot:ro
  ports:
    - "9000:9000"
  restart: unless-stopped
  # MiniCraft only answers through the VPN: MiniGate relays it to MiniLab
  extra_hosts:
    - "mini.craft:${MINIGATE_IP}"
  networks:
    - minilab
    - docker-proxy
  depends_on:
    docker-socket-proxy:
      condition: service_healthy
    mariadb:
      condition: service_healthy
  label_file: ./definition-labels/interface/minisbutler.labels
```

The labels file names the service and sets what the socket proxy allows:

```properties
minilab.service=minisbutler
minilab.label=MinisButler
minilab.emoji=🎩
minilab.category=interface
socket-proxy.allow.get=(/containers/json|/containers/[\w.-]+/(json|stats))
socket-proxy.allow.post=/containers/[\w.-]+/(start|stop|restart)
```

On MiniLab, MinisButler can read containers and their stats, and start, stop and restart them. It can't run commands, create, delete or build anything.

MiniGate's reverse proxy reaches it on the port MiniLab publishes: a plain proxy conf to `mini.lab:9000` is enough.

#### On MiniGate

MiniGate's [compose/utils.yml](https://github.com/TitaniumTygerr/minigate/blob/main/compose/utils.yml) runs two containers for MinisButler:

- **`docker-socket-proxy`**, published on port 2375 and open to MiniLab's IP only. Its allowlist is set in variables, since MinisButler's labels live on MiniLab: list containers, read their stats, and run commands in `wireguard` (`wg show` and the peer names) and in `probe`. Nothing can be started or stopped: no MiniGate service is controllable. Running commands through Docker comes close to root on a machine, hence the IP restriction.
- **`probe`**, an Alpine container that only sleeps: no network, read-only, running as `nobody`. It mounts MiniGate's host files under the same paths MinisButler uses on MiniLab, and MinisButler reads them with `cat` and `stat -f` through `docker exec` (`MINIGATE_PROBE_CONTAINER`).

### 4. The configuration

Every variable is described in [.env.example](.env.example). A machine's variables carry its prefix (`MINILAB_*`, `MINIGATE_*`, `MINICRAFT_*`). For the session key: `openssl rand -hex 32`.

At startup, an incomplete configuration is refused, with the list of **every** problem at once.

### 5. Continuous deployment

Every push to `main` redeploys MinisButler on MiniLab:

1. The [deploy workflow](.github/workflows/deploy.yml) runs on MiniLab's self-hosted runner and drops the commit hash in a folder.
2. On the host, a systemd unit picks it up, fetches that commit into its own clone, rebuilds the image and recreates the container. The build runs the type check, the linter and the tests: if they fail, the running version stays.
3. The workflow waits for the result and prints the build log in GitHub.

The runner never touches Docker. The host side is set up by `scripts/setup-deploy.sh` in the [MiniLab repo](https://github.com/TitaniumTygerr/minilab), which explains it in detail.

## Development

Node 24 or later.

```sh
npm install
cp .env.example .env   # then fill it in
npm run db:start       # local MariaDB "minisbutler-db-local", on 127.0.0.1:3307
npm run dev            # tsx watch, reloads on every change
npm run check          # type check + lint + tests
npm run build          # dist/
```

For `npm run dev`, point the `.env` at your own machine:

```properties
PUBLIC_URL=http://localhost:9000
DATABASE_URL=mysql://minisbutler:dev-password@127.0.0.1:3307/minisbutler
MINILAB_DOCKER_HOST=unix:///var/run/docker.sock
MINILAB_HOST_ROOT=/
MINILAB_DISKS=Système=/
MINILAB_BACKUP_REPORT=/tmp/minisbutler/backup-report/last-run.log
MINILAB_REBOOT_PENDING=/tmp/minisbutler/reboot/pending
MINIGATE_DOCKER_HOST=unix:///var/run/docker.sock
MINIGATE_HOST_ROOT=/
MINIGATE_DISKS=Système=/
```

MiniGate then shows your machine too, under its own name.

And add `http://localhost:9000/auth/discord/callback` to the redirects of your Discord application.

Two more ways to run it:

- `npm run start:docker` runs the production image as `minisbutler-app-local`, on the same database and port. As on MiniLab, Docker goes through a socket proxy with the production allowlist, and host resources are mounted under `/host` ([compose.local.yaml](compose.local.yaml)). MiniGate's panel shows your machine as well, read through `docker exec` in a local probe container, as on the real MiniGate. Ctrl+C stops it, the database keeps running (`npm run db:stop`).
- `npm run start:docker:sshtunnel` does the same, but watches the real MiniLab ([compose.tunnel.yaml](compose.tunnel.yaml)). It first opens an SSH tunnel to MiniLab's Docker socket in the background (`npm run create:sshtunnel`, which replaces any previous tunnel). The tunnel stays open after Ctrl+C: `npm run kill:sshtunnel` closes it. What it does is real (starting, stopping), but the allowlist keeps it to what the production app may do. CPU, RAM, disks and backup stay empty: they're read from the host's files, which don't go through the tunnel. MiniGate shows as unreachable.

### Code layout

```
src/
├── commons/        helpers, types and errors shared by everything
├── dictionaries/   the data (machines, events, permissions, metrics…)
│   └── <name>/       types/ · derived/ (functions derived from the dictionary)
├── managers/       the logic (docker, host, files, wireguard, moonraker, metrics, monitoring…)
│   └── <name>/       internals/ · types/
├── core/           configuration, and assembly of the Core (app.core)
└── plugins/
    ├── web/        the dashboard: Discord sign-in, its own dictionaries and managers, server-rendered views
    └── discord/    the bot: its own dictionaries and managers
```

Everything outside `plugins/` is the Core. Each manager owns one concept and its tables: the others only go through its public methods. Each plugin repeats the Core's layout on a small scale.

ESLint enforces the layers: a dictionary never imports a manager, the Core never imports a plugin, and a plugin never imports the other one. Other conventions: one function per file, and enums rather than strings.

The production `Dockerfile` runs `npm run check` too: an image that fails the type check, the linter or the tests doesn't get built.

## Adapting it

Things that are specific to my setup and worth checking:

- **Machines** are declared in [src/dictionaries/machines](src/dictionaries/machines), each with its sources (Docker, host, WireGuard, backup, Moonraker) and its variable prefix. Adding a machine means an entry there and its variables. For a machine MinisButler doesn't run on, host files and the backup report are read in a probe container (`<PREFIX>_PROBE_CONTAINER`).
- **Services** are followed through Docker labels. Only `minilab.service` is required:

  | Label                  | Default           | Role                                                                              |
  | ---------------------- | ----------------- | --------------------------------------------------------------------------------- |
  | `minilab.service`      | —                 | Service id (required).                                                            |
  | `minilab.label`        | the id, formatted | Displayed name.                                                                   |
  | `minilab.emoji`        | 📦                | Displayed emoji.                                                                  |
  | `minilab.category`     | `other`           | `game-servers`, `apps`, `web-apps`, `dev-tools`, `interface`, `utils`, `network`. |
  | `minilab.controllable` | `false`           | Can be started, stopped and restarted from Discord and the dashboard.             |

- **VPN peer names** come from the WireGuard server config, which [linuxserver/wireguard](https://github.com/linuxserver/docker-wireguard) writes with a `# peer_<name>` comment above each peer.
- **The backup report** is the log written by the backup container of MiniLab and of MiniGate.
- **Alert thresholds** are in [src/managers/monitoring/internals/thresholds.ts](src/managers/monitoring/internals/thresholds.ts). The colors of the dashboard and the bot follow [src/dictionaries/levels](src/dictionaries/levels).
- **Texts** are in French, and dates use the `Europe/Paris` time zone.

## Known limitations

- **Roles are set by hand** in the database, and guests can't do anything yet.
- **People can't see their own data yet.** A VPN peer isn't linked to a Discord account, so MinisButler can't tell whose connections are whose.
- **Alerts only go to the owner.** No other role receives them.
- **One instance per Discord application.** A second one would fight over the slash commands and send every alert twice.

## Roadmap

- **Open MinisButler to VPN guests**, limited to what concerns them:
  - see everything MinisButler stores about them, starting with their own VPN connections, which means linking each VPN peer to a Discord account;
  - DMs about their own VPN connections;
  - commands to see which apps and games are up.

## Questions

Open a [GitHub issue](https://github.com/TitaniumTygerr/minisbutler/issues), whether it's about a design choice or adapting it to your own machines.
