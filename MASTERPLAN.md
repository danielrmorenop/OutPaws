# OutPaws Master Plan

**Updated 2026-11-18.** This is the lean plan of record. `TASKLOG.md` is the running history (what was done, verified, and broken); this file is the current state + what comes next. Read this first in a fresh session, then pull the matching TASKLOG phase only if you need the detail.

Sources of truth: `TASKLOG.md` (history + verified facts), `MEDUSA-ENDPOINTS.md` (verified routes), `TOKENS.md` (design tokens), design mockups in `my-store-frontend/`, `deploy/DEPLOY-AWS.md` (infra runbook).

---

## Where we are (2026-11-18)

- **Production is live and healthy** on the interim domain `outpaws.baizengroup.com` / `api.outpaws.baizengroup.com` — EC2 + Docker Compose + Caddy, real Let's Encrypt certs to Feb 2027, 0 container restarts, nightly `backup.sh` cron, first backup verified on-box and off-box.
- **`outpaws.us` is purchased** (Cloudflare registrar, Cloudflare nameservers confirmed live) and has **no DNS records yet**. Nothing serves it.
- **Not sales-ready.** Zero products in prod, payments are `pp_system_default` (no card checkout possible), no email configured at all (`subscribers/` is empty), shipping rates are seed placeholders ($0.10 / $0.20) against a "Worldwide" zone, mobile layout is effectively unstyled (breakpoints start at 1024–1280 px), and there is no label-printing path.
- Nothing is blocked on infrastructure or code. The blockers are inputs: the shipping rate table, the LLC, the mobile mockups.

## Decisions locked today (2026-11-18)

| Area | Decision |
|---|---|
| Domain | Cut to `outpaws.us` (apex storefront, `api.` backend+admin, `www.` → 301). Then kill the interim domain entirely — 301 stub for ~30 days, then delete. `www` stays in the Caddyfile (it becomes useful once a `www` A record exists). |
| Email | **Zoho Mail Basic**, 1 user, ~$12/yr, SMTP enabled. Transactional + owner replies only. **Marketing = Klaviyo, never this mailbox** (Zoho forbids bulk/burst sending; external sending is reputation-capped at ~50–500/hour). No Cloudflare Email Routing. |
| Payments | **Authorize.net** via the owner's ISO-reseller friend. LLC required first. Vet `github.com/AuthorizeNet/medusa-payment-plugin` for Medusa v2; fallback = custom provider over Accept.js. Rejected: Stripe, PayPal, Braintree (=PayPal), Adyen (overkill). |
| Media | **S3**, bucket `outpaws-media` (us-east-1), prefix `static/`, `FILE_S3_FILE_URL=https://media.outpaws.us` (Cloudflare-fronted later). Bucket name + file URL are permanent because Medusa stores full URLs in DB rows. No images uploaded until the domain cut and S3 are both live. |
| Shipping | **US only** — international zones deleted from the seed. Flat rates per state batch (one service zone per batch) + free-shipping threshold via option rules. Labels manual (EasyPost / Pirate Ship) first, EasyPost "Print label" admin widget later. |
| Mobile | No mobile mockups exist in the repo (all 7 `*.dc.html` are single 1440 px artboards, verified against git history and a full filesystem search). Owner re-exports phone artboards in a few days; otherwise I draft a mobile spec from the existing zine/dossier tokens for sign-off. |

## Sequence (this is the order — don't reorder without a reason)

1. **Domain cutover → `outpaws.us`.** Grey-cloud (DNS-only) A records for `@`, `www`, `api` → the EIP. GitHub Variables + CI storefront build **before** the DNS cut. Then box `DOMAIN=outpaws.us` + `docker compose up -d`. Full step-by-step in TASKLOG **Phase F**. Do not proxy with Cloudflare — proxied records break ACME → 525s.
2. **S3 media + backups off-volume.** `FILE_S3_*` in `deploy/.env`; flip `BACKUP_S3_BUCKET` / `AWS_REGION`.
3. **Products.** Import the dev catalog or re-enter in admin — decided at this step, with S3 already as the file provider.
4. **Email.** Zoho SMTP (`smtp.zoho.com:465`, app password) + SPF/DKIM/DMARC in Cloudflare + Medusa notification provider + `order.placed` subscriber. EC2 blocks port 25 — 465/587 are fine.
5. **Shipping rates.** Rewrite `apps/backend/src/migration-scripts/initial-data-seed.ts` **and** the live DB so they never drift. Waiting on the owner's rate table.
6. **Authorize.net.** File the LLC (critical path). Build against the free Authorize.net sandbox meanwhile. Remove the Stripe-only checkout branching in the storefront.
7. **Mobile pass.** Fix the breakpoint taxonomy first, then page-by-page (homepage → PDP → archive → cart → checkout → account/manifesto).
8. **Labels.** Manual at first; EasyPost admin widget when volume justifies it.
9. **Housekeeping.** Restore drill (never run), rotate the admin password (exposed in a Phase E chat), compose log caps, pin `runs-on: ubuntu-24.04`, replace "Medusa Store" metadata + starter OG images, retire the stale `DEPLOY-NOTES.md` / `render.yaml`, ~75 deferred npm-audit findings.

## What the owner owes before each step can finish

- **Step 5:** state batches + prices, free-shipping threshold, AK/HI/territory policy, flat vs weight-based.
- **Step 6:** the LLC filing, then ISO onboarding (Accept.js enabled, gateway fee waived, no monthly minimum, webhooks on, statement descriptor = OutPaws).
- **Step 7:** re-exported phone artboards (or a yes to me drafting the mobile spec).
- **Step 2:** S3 bucket name is decided (`outpaws-media`) — create it and scope an IAM user to that bucket only.

## How we work (unchanged rules that still hold)

1. One task per fresh session; commit before starting and after review; commit message names the step.
2. After each task: run the stack, actually look at the page, then commit. Two-strikes rule — if the same failure happens twice, stop and surface the diff/error rather than looping.
3. Every task ends with a `TASKLOG.md` entry: what changed, files touched, anything left unverified. Keep entries dense but honest; "unverified" is a valid outcome.
4. Never paste real secrets into chat — `.env` files only, never committed (`deploy/.env` and `deploy/backups/` are gitignored).
5. Use the design tokens in `TOKENS.md`; do not copy absolute-positioned 1440 px layouts — build responsive flex/grid.
6. Token budget note (owner, 2026-11-18): keep memory work cheap — read `MASTERPLAN.md` first, open `TASKLOG.md` at the tail or by phase, and grep rather than reading whole files.

## Standing traps (each one already cost us time once)

- Cloudflare **grey cloud** for `@` and `api`, or Caddy never sees ACME and every visitor gets a 525.
- The `baizengroup.com` zone has an inherited **proxied wildcard**; check `outpaws.us` for the same before trusting resolution.
- CI: use **Run workflow** on `master`, never "Re-run all jobs" (re-runs the pinned pre-admin-fix commit).
- Medusa stores **absolute media URLs** in the DB — set `BACKEND_PUBLIC_URL` / S3 file URL correctly *before* uploading anything.
- The prod DB and the dev DB are separate; prod has no products until step 3.
- `pg_dump` writes `COPY` blocks, not `INSERT`s — grepping for `^INSERT INTO` makes a full backup look empty.
