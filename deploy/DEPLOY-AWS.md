# OutPaws — Production Deploy on a Single AWS EC2 (t3.small)

> **Audience:** beginner-friendly. Every step gives you the exact commands.
> Follow the steps **in order**. Each section says when you'll know it worked.
>
> **What this is:** one `t3.small` (2 vCPU / 2 GB RAM / 30 GB gp3) running all of
> OutPaws via Docker — Postgres 16, Redis 7, the Medusa backend, the Next.js
> storefront, and Caddy (which serves HTTPS and reverse-proxies to the two apps).
>
> **What this is NOT:** no RDS, no ElastiCache, no Load Balancer, no NAT Gateway.
> Those are all deliberately avoided to keep the bill minimal (see §13).

```
                 ┌───────────────────────── single EC2 (t3.small) ─────────────────────────┐
 Internet        │                                                                         │
   │             │   Caddy :80/:443                                                        │
   ├───────────► │   ┌────────────┐   ┌────────────┐                                       │
   │ store.  ──► │   │ storefront │   │  backend   │                                       │
   │  domain     │   │  :3000     │   │   :9000    │                                       │
   │ api.   ───► │   └─────┬──────┘   └─────┬──────┘                                       │
   │  domain     │         │                │            ┌──────────┐   ┌─────────┐        │
   └────────────►└─────────┴────────────────┴───────────►│ postgres │   │  redis  │        │
                 └────────────────────────────────────────┴──────────┘   └─────────┘        │
```

---

## 0. Prerequisites (before you touch AWS)

You need these four things ready:

1. **A GitHub account** with the OutPaws repo.
2. **A domain** (e.g. `your-domain.com`) that you can create DNS records for.
3. **An AWS account** with billing set up (use the web console, no AWS CLI required).
4. **A Postgres publishable key** — you'll create this in the admin UI in §8.

> ⚠️ **Cost guardrail (important):** Do **not** create a **NAT Gateway**,
> **ALB/ELB (Load Balancer)**, **RDS**, or **ElastiCache**. This design runs
> everything on the single EC2 box. A NAT Gateway alone is ~$32/month + data
> processing fees. We use the internet gateway + public IP only.

> ### First deploy — the exact order (do NOT build the storefront before you have the key)
>
> 1. **Build + push the BACKEND image** (CI) — the backend needs no build args, so this always runs.
> 2. **Pull + start the backend** on the box — on first boot it **migrates + seeds** the baseline store (region, sales channel, stock location, shipping options, and a publishable API key — see §8).
> 3. **Create the first admin user** — `medusa user` (§8a).
> 4. **Read the seeded publishable key** — admin → Settings → API Keys (§8b).
> 5. **Set the GitHub Variables** — especially `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` — with that `pk_...`.
> 6. **Build + push the STOREFRONT image** (CI) — now the build gate passes because the key is set.
> 7. **Pull + start the storefront** on the box.
>
> The storefront is built *before* it's run but *after* the backend exists, because its build bakes in the publishable key. That ordering is the whole trick.

---

---

## 1. Create the EC2 instance (t3.small)

In the AWS Console → **EC2 → Instances → Launch instances**:

| Setting | Value |
|---|---|
| Name | `outpaws-prod` |
| AMI | **Ubuntu Server 24.04 LTS** (or 22.04) |
| Instance type | **t3.small** (2 vCPU, **2 GB** memory) |
| Storage | **30 GB gp3** |
| Key pair | Create/import a key pair (e.g. `outpaws.pem`) — download the `.pem` |
| Network | Default VPC is fine |
| Auto-assign public IP | **Yes** |
| Security group | Create a new one — configure in §2 |

Launch it. Then **note the Public IPv4** (EC2 → Instances → `outpaws-prod` →
"Network" tab). You'll use it in §3 (DNS) and to SSH in.

> 💡 t3.small has **burstable** CPU. For a small catalog this is plenty. If you
> later see "CPU credits exhausted" warnings, the burst pool ran dry — the box
> doesn't die, it throttles. For launch it's fine.

---

> 💡 **Free tier (AWS, 2025+ accounts):** new accounts created after
> **15 Jul 2025** get **750 hours/month** of a free instance for **12 months** —
> `t2.micro`, `t3.micro`, `t3.nano`, or `t4g.micro` — plus 10 GB/mo egress. The
> free choice here is **`t3.micro` (2 vCPU / 1 GB)**: it's workable because §4's
> 2 GB swap brings it to ~3 GB, but it's tight for Postgres + Redis + two Node
> apps. If you have billing, **`t3.small` (2 vCPU / 2 GB, ~$15/mo)** is the
> comfortable pick. (Avoid `.nano` for this stack.)

---

## 2. Security Group (the firewall)

EC2 → **Security groups** → your new group → **Edit inbound rules**. Add **only**
these:

| Type | Port | Source | Notes |
|---|---|---|---|
| SSH | 22 | **Your home/office IP** (`x.x.x.x/32`) | NOT `0.0.0.0/0` |
| HTTP | 80 | `0.0.0.0/0` | Let's Encrypt + HTTP→HTTPS redirect |
| HTTPS | 443 | `0.0.0.0/0` | real traffic |
| HTTPS (QUIC) | 443 (UDP) | `0.0.0.0/0` | HTTP/3 (optional) |

**Outbound:** leave the default `0.0.0.0/0` (the box needs internet for `apt`,
GHCR pulls, and Let's Encrypt).

> 🔒 **SSH source:** use your own IP, not `0.0.0.0/0`. Find it at
> `https://ifconfig.co`, then put `<that IP>/32`. If your home IP changes, update it.

**Done when:** the rule list shows exactly SSH(22, your IP), HTTP(80), HTTPS(443).

---

## 2.5. Allocate an Elastic IP (EIP) — so DNS survives a reboot

The auto-assigned public IP is **ephemeral**: if the instance is stopped and
restarted it can get a *different* IP, which would silently break your DNS A
records. Pin a stable **Elastic IP** instead.

1. EC2 console → **Elastic IPs** → **Allocate new address** → Type *Your VPC* → **Allocate**.
2. Select it → **Actions → Associate address** → pick your instance → **Associate**.
3. **Note the EIP.** Use *this* address (not the old ephemeral one) in the §3 DNS records.

> An EIP attached to a running instance is free. (An *unassociated* EIP is
> charged after 24 h, so don't leave one floating.)

---

## 3. DNS records

In your DNS provider (or Route 53), create two **A records**:

| Name | Type | Value | TTL |
|---|---|---|---|
| `your-domain.com` (apex) | A | `<Elastic IP from §2.5>` | 300 |
| `www.your-domain.com` | A | `<Elastic IP from §2.5>` | 300 |
| `api.your-domain.com` | A | `<Elastic IP from §2.5>` | 300 |

Wait ~1–5 min, then verify:

```bash
# from your laptop
nslookup your-domain.com
nslookup www.your-domain.com
nslookup api.your-domain.com
```

**Done when:** both return your EC2's public IP. (Caddy cannot obtain TLS
certs until these resolve — so do this before §8.)

---

## 4. First boot: swap + Docker on the EC2

SSH in (replace the IP and path to your `.pem`):

```bash
ssh -i outpaws.pem ubuntu@<EC2 public IP>
```

> Ubuntu's default user is `ubuntu` (on the 24.04 AMI).

**4a. Add a 2 GB swap file** (your safety net for the ~2 GB memory budget):

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
echo 'vm.swappiness=10' | sudo tee /etc/sysctl.d/99-outpaws.conf
sudo sysctl --system
```

Verify: `free -h` → should show `Swap: 2.0Gi`.

**4b. Install Docker + Compose plugin (official script):**

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
newgrp docker                 # apply group without a full logout
docker compose version
```

**Done when:** `docker compose version` prints a version (e.g. `v2.x.x`).

**4c. Get the code on the box** (so `deploy/` is available):

```bash
cd ~
git clone git@github.com:<owner>/outpaws.git
cd outpaws
```

> Make sure the branch you clone has `deploy/` committed, and that the CI build
> in §5 has produced the images first.

---

## 5. Build + push the images (GitHub Actions → GHCR)

The two app images are built by CI and stored on **GitHub Container Registry
(GHCR)** — you do *not* build them on the EC2 box.

**5a. Set the storefront build Variables.** In your repo, go to
**Settings → Secrets and variables → Actions → Variables → New repository variable**
and add each of these:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | your `pk_...` key (**required** — storefront build fails without it) |
| `NEXT_PUBLIC_MEDUSA_BACKEND_URL` | `https://api.your-domain.com` |
| `NEXT_PUBLIC_DEFAULT_REGION` | `us` (lowercase country code inside the seeded "Worldwide" region) |
| `NEXT_PUBLIC_BASE_URL` | `https://your-domain.com` (the apex) |
| `NEXT_PUBLIC_STRIPE_KEY` | your `pk_live_...` key (optional — only for card checkout) |
| `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY` | your Medusa-Payments `pk_...` (optional) |
| `NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID` | your `ba_...` id (optional) |

> `NEXT_PUBLIC_*` values are public by design, so **Variables** (not Secrets) is
> the right home. The workflow reads them via `${{ vars.NEXT_PUBLIC_... }}`.
> The storefront **build fails** without `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
> (enforced at build time), so that one is mandatory.
>
> **Intentionally left UNSET in production:** `NEXT_PUBLIC_SHOW_PLACEHOLDERS`
> and `NEXT_PUBLIC_ALLOW_INDEXING` are dev-only feature flags — do *not* set them
> here, and do *not* set them in `deploy/.env`.

**5b. Trigger the build.** Push to `master`, **or** run it manually:
**Actions → "Build & push images" → Run workflow.**

Watch the two jobs (backend, storefront) go green.

**Done when:** the images exist at
`https://ghcr.io/<owner>/backend` and `https://ghcr.io/<owner>/storefront`.

> If the packages show as **Private** (the default), that's fine — we log in on
> the EC2 box to pull them. (You *could* make them public, but private + login
> is the safer default.)

---

## 6. Log in to GHCR on the EC2 box (to pull the images)

Create a **classic personal access token** at
`https://github.com/settings/tokens` with the single scope **`read:packages`** —
that is the exact scope GHCR pull needs. A **fine-grained token** works too, with
permission **"Read packages"** scoped to your repo. The key fact: the token must
carry package-read access. On the EC2 box:

```bash
# username = your GitHub login; password = the token (read:packages scope)
echo "<YOUR_GITHUB_TOKEN>" | docker login ghcr.io --username <GITHUB_USERNAME> --password-stdin

docker pull ghcr.io/<owner>/backend:latest
docker pull ghcr.io/<owner>/storefront:latest
docker images | grep ghcr.io
```

**Done when:** `docker images` lists `ghcr.io/<owner>/backend` and
`ghcr.io/<owner>/storefront`.

---

## 7. Configure the environment

```bash
cd ~/outpaws/deploy
cp .env.example .env
chmod 600 .env        # secrets — keep it owner-only
```

Open `.env` (e.g. `sudo nano .env`) and fill in:

- **Domain:** replace every `your-domain.com` with your real domain.
- **Postgres password:** set `POSTGRES_PASSWORD` to a strong value.
- **Medusa secrets** (generate three 64-char hex strings):
  ```bash
  openssl rand -hex 32   # run this THREE times, paste one result per line
  ```
  Put them in `JWT_SECRET`, `COOKIE_SECRET`, `AUTH_MFA_ENCRYPTION_KEY`.
- **CORS:** these are pre-filled from `DOMAIN` in `.env` (Compose expands
  `${DOMAIN}`). Confirm they read:
  `STORE_CORS=https://<domain>,https://www.<domain>` and
  `AUTH_CORS=https://<domain>,https://www.<domain>,https://api.<domain>`.
- **Storefront:** set `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` to your real `pk_...`
  and `NEXT_PUBLIC_MEDUSA_BACKEND_URL=https://api.your-domain.com`.
- **File uploads:** `BACKEND_PUBLIC_URL` is what the backend puts in image/file
  fields it hands back to the client. It's pre-filled from `${DOMAIN}` in
  `.env` (Compose resolves it to `https://api.<domain>/static`). Leave it as-is
  unless you change the API base. **Without it, the backend defaults to
  `http://localhost:9000/static`, so uploaded images get localhost addresses.**
  The S3 upload vars (`FILE_S3_*`) are optional
  and unset by default — uploads use the local provider until you set them.

> CORS values must be **full origins** (`https://host`), no trailing slash.
> `AUTH_CORS` must contain **both** the storefront and the admin origins.

---

## 8. Start the BACKEND first (migrations + seed)

Starting the backend first matters: on first boot it runs the Medusa migrations, and the `initial-data-seed` migration script **creates the whole baseline store** (region, sales channel, stock location, shipping options, and a **publishable API key**). The one thing it does *not* create is an **admin user** — you make that by hand.

```bash
cd ~/outpaws/deploy

# 1) Start the data layer + backend (skip the storefront for now):
docker compose up -d postgres redis backend

# 2) Watch it come up (should hit "healthy" within ~60-90s):
docker compose ps
docker compose logs -f backend
```

**Check the health endpoint** (internally, on the box):

```bash
docker compose exec backend curl -fsS http://localhost:9000/health
```

### 8a. Create the first admin user (the seed does NOT make one)

Run the Medusa CLI **inside the backend container** — it inherits `DATABASE_URL` from the container's environment, so it talks to the same database:

```bash
docker compose exec backend npx medusa user \
  -e admin@your-domain.com \
  -p 'ChangeMe-Now-SetSomethingStrong!'
```

- The exact flags (`@medusajs/cli` 2.x): **`-e` = email, `-p` = password**.
- This command creates the user and then **keeps the process running** by design. Once it reports the user was created, press **Ctrl+C** to exit.

### 8b. Open the admin UI and read the publishable key

The admin app is served by the backend at **`/app`** (not `/admin`):

```
https://api.your-domain.com/app
```

1. Sign in with the admin email/password you just created.
2. **Settings → API Keys** — the seed already created **"Default Publishable API Key"**. Copy its `pk_...` value.
3. (Optional) **Settings → Store** — set the store name.

> The **publishable key** is the value that goes into `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` — in **both** `deploy/.env` and the GitHub **Variable** (so the CI storefront build can inline it). It's safe to expose; the *secret* (private) key stays server-side.

**If the admin UI will not load**, read the same key straight from the database instead (run from `deploy/`):

```bash
docker compose exec postgres psql -U outpaws -d outpaws \
  -Atc "select token from api_key where type='publishable'"
```

Verified against Medusa 2.21.2 in a live container: the seeded key is the row titled **"Default Publishable API Key"** and the `pk_...` value lives in the **`token`** column — there is no `publishable_key` column in this version, and the `redacted` column only shows a masked copy.

**Done when:** `https://api.your-domain.com/app` loads and you can sign in, you've copied the `pk_...` publishable key, and `docker compose ps` shows `backend` as **healthy**.

### What a fresh database contains

Created automatically by the `initial-data-seed` migration on the first `db:migrate`, so it's already there when the backend first boots:

| Entity | Name / value |
|---|---|
| Region | **"Worldwide"** — currency **USD**, covers all ~250 country codes, payment provider `pp_system_default` |
| Tax regions | one per country, provider `tp_system` |
| Stock location | **"OutPaws Fulfillment"** (Copenhagen, DK), linked to `manual_manual` |
| Fulfillment set | **"Worldwide delivery"** (type `shipping`) → service zone **"Worldwide"** (all countries) |
| Shipping options | **"Standard Shipping"** (flat **$10**, 2-3 days) and **"Express Shipping"** (flat **$20**, 24 h), both enabled in-store |
| Sales channel | **"Default Sales Channel"** |
| Publishable API key | **"Default Publishable API Key"** (this is your `pk_...`) |

**You must create by hand (the seed does NOT):**

- The **admin user** — `docker compose exec backend npx medusa user -e ... -p ...` (§8a).
- **Products** — add them in the admin dashboard.

Everything else (region, stock location, shipping, the publishable key) is already present after the first `db:migrate`.

---

## 9. Start the STOREFRONT and verify

```bash
cd ~/outpaws/deploy
# make sure .env has the real NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY, then:
docker compose up -d storefront

docker compose ps            # storefront -> healthy
docker compose logs -f storefront
```

**Smoke test from the box:**

```bash
docker compose exec storefront curl -fsS http://localhost:3000/ | head -c 200
```

**Then test from the internet** (open in your browser):

```
https://your-domain.com/              # storefront (apex) should render
https://api.your-domain.com/health    # backend health via Caddy
https://api.your-domain.com/app       # admin UI
```

**Done when:** the storefront homepage loads over HTTPS and can browse your
products (it's SSR, so it calls the backend on each page).

---

## 10. Go-live checklist (before you call it "live")

- [ ] Both the **apex** and **www** domains (and `api.`) load over **HTTPS** (padlock, no warnings).
- [ ] `https://api.your-domain.com/health` returns ok.
- [ ] `https://your-domain.com/` shows your real catalog.
- [ ] A real **checkout** works end-to-end (Stripe test or live).
- [ ] **CORS** is right: the storefront's network tab shows no CORS errors.
- [ ] You recorded the **publishable key** (admin → Settings → API Keys) and the storefront uses it.
- [ ] `.env` is `chmod 600`, not committed to git (it's in `.env`, not `.env.example`).
- [ ] `free -h` shows swap present; `docker compose ps` shows all services **healthy**.
- [ ] First backup ran successfully (see §11) — *before* you rely on it.
- [ ] You have the **admin login**, **Stripe keys**, and **publishable key**
      written down somewhere safe (a password manager).

---

## 11. Backups & restore

### Daily backup (Postgres + uploads)

The script lives at `deploy/backup.sh`. Run it on a schedule (daily at 03:00):

```bash
cd ~/outpaws/deploy
chmod +x backup.sh restore.sh
./backup.sh                 # run once now to make sure it works
crontab -e
# add this line:
0 3 * * * cd /home/ubuntu/outpaws/deploy && ./backup.sh >> /var/log/outpaws-backup.log 2>&1
```

- Backups land in `deploy/backups/db/` and `deploy/backups/uploads/`.
- **14-day retention** is automatic (older files are deleted).
- **Optional S3:** set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`,
  and `BACKUP_S3_BUCKET` in `deploy/.env` (and install the AWS CLI on the box) to
  also push each backup to S3. See §13 for the cost of a bucket.

### Restore (DESTRUCTIVE — drops & recreates the DB)

```bash
cd ~/outpaws/deploy
./restore.sh                      # restores the newest dump
# or: ./restore.sh path/to/specific.sql.gz
# (you must type YES; it recreates the database and restores)
docker compose restart backend
```

> Always test a restore *from a throwaway copy* before you need it for real.

---

## 12. Updating to a new release

Because images are built by CI and pulled by tag, updating is a one-liner:

```bash
cd ~/outpaws/deploy

# Option A: pull the newest `latest` and recreate:
docker compose pull
docker compose up -d

# Option B: pin an exact commit for reproducibility:
#   set IMAGE_TAG=sha-<short-sha> in .env, then:
docker compose pull
docker compose up -d
```

`db:migrate` runs automatically on backend start, so schema changes apply on
update. Take a backup right before a big update.

---

## 13. Cost guardrails (what NOT to add)

| Thing | Why we avoid it | Rough cost if added |
|---|---|---|
| **NAT Gateway** | We pull images via the instance's public IP; no private subnets | ~$32/mo + data fees |
| **ALB / ELB** | Caddy already does TLS + proxying on the box | ~$18+/mo |
| **RDS** | Postgres runs in a container w/ a volume; simpler + cheaper | $30+/mo |
| **ElastiCache** | Redis runs in a container | $15+/mo |
| **S3 backup bucket** (optional) | Only if you want off-box backups | ~$0.023/GB-mo + ops |

**Expected baseline:** one `t3.small` (~$15/mo) + 30 GB gp3 (~$3/mo) +
public-IP/EIP + a little data transfer ≈ **~$20–30/month**, plus a few cents
for S3 if you enable it. Well within the "keep costs minimal" goal.

---

## 14. Troubleshooting

| Symptom | First thing to check |
|---|---|
| Backend never "healthy" | `docker compose logs backend` — usually a bad `DATABASE_URL`/secret. |
| Storefront 502 | `docker compose logs storefront` — usually the publishable key or backend URL is wrong (baked at build time → rebuild via CI). |
| CORS errors in browser | `AUTH_CORS`/`STORE_CORS` must be the **exact** `https://host` origins. |
| No TLS / browser warns | DNS A records not set (§3), or ports 80/443 blocked (§2). |
| `OOM killed` in logs | Over the 2 GB budget — raise to `t3.medium` or trim `shared_buffers`/caps in `docker-compose.yml`. |
| `denied: requested access` pulling | GHCR login (§6) — re-run `docker login ghcr.io`. |
| Slow / throttled CPU | t3.small burst exhausted — check EC2 CloudWatch "CPU Credits". |

Useful commands:

```bash
docker compose ps                 # who's up / healthy
docker compose logs -f <service>  # follow one service's logs
docker compose down && docker compose up -d   # full restart (data volumes persist)
free -h                           # memory + swap
df -h                             # disk (backups live here)
```

---

## 15. 6-month deadline checklist

To be fully live and sustainable by the deadline, make sure **all** of the
following are true:

- [ ] **Code done** — backend + storefront feature-complete and tested locally.
- [ ] **CI green** — `master` pushes build both images (Actions) and push to GHCR.
- [ ] **EC2 up** — t3.small running, swap + Docker installed.
- [ ] **Domain live** — `store.` and `api.` on HTTPS with valid certs.
- [ ] **Backend healthy** — migrations run, store + publishable key created.
- [ ] **Storefront live** — real catalog browsable, checkout completes a real order.
- [ ] **Backups running** — daily `backup.sh`, 14-day retention, (S3 optional).
- [ ] **Cost check** — AWS bill is ~$20–30/mo (no NAT/ALB/RDS/ElastiCache).
- [ ] **Runbook + credentials stored** — admin login, Stripe keys, publishable key,
      and this runbook saved in a password manager / team wiki.
- [ ] **One restore tested** — you've actually restored a dump at least once.

---

## Appendix: File map (what lives where)

| Path | Purpose |
|---|---|
| `deploy/backend.Dockerfile` | Medusa 2 production image (multi-stage) |
| `deploy/storefront.Dockerfile` | Next.js 15 production image (multi-stage, build-arg driven) |
| `deploy/docker-compose.yml` | The 5-service single-host stack |
| `deploy/Caddyfile` | Reverse proxy + automatic HTTPS |
| `deploy/.env.example` | Template for `deploy/.env` (copy + fill in) |
| `deploy/backup.sh` / `deploy/restore.sh` | DB + uploads backup / restore |
| `.github/workflows/build-images.yml` | CI: build + push both images to GHCR |
| `my-store-backend/outpaws/.dockerignore` | Keeps the build context clean |
| `TASKLOG.md` | Task/phase history (this task is Phase C.3) |

<!--MORE-->

