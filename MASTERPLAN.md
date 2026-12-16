# OutPaws Master Plan

**Updated 2026-11-18.** This is the lean plan of record. `TASKLOG.md` is the running history (what was done, verified, and broken); this file is the current state + what comes next. Read this first in a fresh session, then pull the matching TASKLOG phase only if you need the detail.

Sources of truth: `TASKLOG.md` (history + verified facts), `MEDUSA-ENDPOINTS.md` (verified routes), `TOKENS.md` (design tokens), design mockups in `my-store-frontend/`, `deploy/DEPLOY-AWS.md` (infra runbook).

---

## Where we are (2026-11-18)

- **Production now lives on the permanent domain `outpaws.us` / `api.outpaws.us`** (cut over 2026-11-18 evening, TASKLOG **Phase F.1**). EC2 + Docker Compose + Caddy, fresh Let's Encrypt certs to **2027-02-16**, `www` → 301, all containers healthy, publishable key unchanged, zero `baizengroup` strings in `deploy/.env` or the storefront runtime env.
- ✅ **Placeholder "Testing" product deleted 2026-12-15 23:41 UTC** — `apps/backend/src/scripts/delete-product.ts` (commit `3aab846`) ran the same `deleteProductsWorkflow` the admin Delete button uses. Verified after: Store API count **6** (only real products), `/us/products/testing` → 404, homepage HTML has zero `testing` mentions. Its S3 image stays in the bucket as an orphan (harmless).
- ⚠ **Admin password rotation still owed** (exposed in a Phase E chat). Evidence it has *not* happened as of 2026-12-15 23:42 UTC: `public.user.updated_at` = **2026-11-03 06:39 UTC** and `provider_identity` (`provider = emailpass`, the credential row a password change re-saves) = **2026-11-03 06:09 UTC** — neither row has moved since onboarding. One admin user, `dm305@proton.me`.
- ⚠ Interim domain `outpaws.baizengroup.com` serves nothing (TLS error); **teardown decided = delete the two DNS records, no redirect** (TASKLOG Phase F.2) — records still live as of 2026-11-18 20:00, so this delete is still owed.
- ⚠ Backups still land on the same EBS volume as the database. `backup.sh` already supports S3; only `BACKUP_S3_BUCKET` + `AWS_REGION` in `deploy/.env` are missing.
- **`outpaws.us` is purchased** (Cloudflare registrar + nameservers), A records for `@` / `www` / `api` are live, all **DNS-only (grey cloud)**.
- **Not sales-ready.** Payments are `pp_system_default`, which is worse than "no card checkout": it lets a visitor **complete an order with nothing charged** (verified 2026-12-15 — a test cart went all the way to Order #1, $36.97, unpaid; then cancelled). No email configured at all (`subscribers/` is empty), mobile layout is effectively unstyled (breakpoints start at 1024–1280 px), and there is no label-printing path. Catalog (6 plushies, 24 photos) and shipping bands ($3.99/$4.99/$5.99/$6.99 over 4 US zones) went live 2026-12-15.
- ✅ **Storefront deploy unblocked and done** (2026-12-15): `ghcr.io/danielrmorenop/storefront` is public, the box pulled today's image and the PDP add-to-cart fix + 48-state dropdown are live (TASKLOG **Phase I**).
- ⚠ **Backend deploy still blocked — and a fine-grained PAT can never fix it** (2026-12-15 night): GitHub documents **"Using fine-grained personal access token to access Packages"** as a *major gap* of fine-grained tokens (docs: *Managing your personal access tokens → Fine-grained PAT limitations*), which is exactly why the owner's `outpaws-dev` token shows **no "Packages" entry** under Repository permissions ("No items available") — the toggle does not exist. Proof the token is otherwise healthy: `GET /user` → `danielrmorenop`, `GET /repos/danielrmorenop/OutPaws` → visible, `GET /actions/runs` → `200`, but `GET /repos/.../packages` → `404` and `GET /v2/danielrmorenop/backend/manifests/latest` → **403 DENIED**; on the box `docker login` **succeeded** and `docker pull` says **denied**. The owner also cannot flip the package to public (visibility reverts on save). **Fix (only token route): a personal access token (classic) with the `read:packages` scope and nothing else.** Already in place: `~ubuntu/.config/outpaws/ghcr-token` (mode 600) + a successful login, so replacing that one file's contents and re-running `docker login` is the whole remaining step.
- 🔧 **Registry-free alternatives, ranked:** (1) `docker buildx build -f deploy/backend.Dockerfile -t ghcr.io/danielrmorenop/backend:latest my-store-backend/outpaws` **on the box** (source is already at `fad4112`; box has docker 29.9.2 + buildx 0.38.1, `2G` swap, 8.7 GB free disk, and compose caps backend at `900m`; a cold no-cache `npm ci` + `medusa build` on 2 GB is a 10–20 min gamble that can slow the live site) — the tag trick means **no compose edit and no registry at all**. (2) `docker save` a locally built image → `scp` → `docker load` (~350 MB compressed over the home line, zero GitHub auth). (3) Extend CI to *also* push the backend image into the **already-public `storefront` package** as tag `backend-latest` (anyone can read it; compose then uses that ref) — permanent and credential-free, but the backend layer sits in a public package. (4) Self-hosted Actions runner on the box (worst: burns Actions minutes to rebuild an image GHCR already has, and `:latest` stays un-pullable).
- ✅ **Rollback staged**: the previously running image is tagged `ghcr.io/danielrmorenop/backend:rollback-20261118` on the box (same `3.56 GB` layers as the live container), so a bad new image is one `docker tag` from being undone. CI has since built `backend:latest` from `3aab846` (green `23:45:12 UTC`), so the pullable image already contains the catalog import, the shipping script, the free-shipping apply/revert pair and `delete-product.ts`.
- ✅ **The box's git checkout is reconciled** (2026-12-15 night): it had sat on `668c281 "domain change success, rebuild backend and frontend"` — 1 ahead / 15 behind — and that commit touched **only** `deploy/backups/**` artifacts (16 `db/` + 16 `uploads/` files, nothing in `deploy/` or `apps/`), so it was discarded, not cherry-picked. The box is now exactly on `origin/master` (`8747d19`, 0/0) with a clean tree; `deploy/.env` is gitignored so it survived the reset (91 non-empty lines, one `FILE_S3_ENDPOINT`), `GITHUB_ORG=danielrmorenop` / `IMAGE_TAG=latest` / `DOMAIN=outpaws.us` intact, and the Nov backups stayed on disk (now ignored, not tracked). Config tarball: `~ubuntu/archive/deploy-config-20261215.tar.gz`.
- Inputs still owed: the LLC, the mobile mockups, price rounding. Free-shipping-at-$45 is now a **build task, not a decision**: it cannot be done in the Promotions tab (see the Shipping row), so it needs the custom fulfillment provider.

## Decisions locked today (2026-11-18)

| Area | Decision |
|---|---|
| Domain | Cut to `outpaws.us` (apex storefront, `api.` backend+admin, `www.` → 301). Then kill the interim domain entirely — 301 stub for ~30 days, then delete. `www` stays in the Caddyfile (it becomes useful once a `www` A record exists). |
| Email | **Zoho Mail Basic**, 1 user, ~$12/yr, SMTP enabled. Transactional + owner replies only. **Marketing = Klaviyo, never this mailbox** (Zoho forbids bulk/burst sending; external sending is reputation-capped at ~50–500/hour). No Cloudflare Email Routing. |
| Payments | **Authorize.net** via the owner's ISO-reseller friend. LLC required first. Vet `github.com/AuthorizeNet/medusa-payment-plugin` for Medusa v2; fallback = custom provider over Accept.js. Rejected: Stripe, PayPal, Braintree (=PayPal), Adyen (overkill). |
| Media | **S3 — LIVE since 2026-12-15**: bucket `outpaws-media` (**us-east-2**, same region as the EC2 box — the earlier us-east-1 note was wrong, the instance is Ohio), prefix `static/`, `FILE_S3_FILE_URL=https://outpaws-media.s3.us-east-2.amazonaws.com` (plain bucket URL; the Cloudflare-fronted `media.outpaws.us` idea is dropped — it would need a DB URL rewrite later). Public read is granted by a bucket policy scoped to `static/*` only. Bucket name + file URL are permanent because Medusa stores full URLs in DB rows. |
| Shipping | **US only — LIVE 2026-12-15.** Four service zones of lower-case state codes over one fulfillment set, one flat `Ground Shipping` option each: $3.99 (FL GA AL SC MS TN KY LA AR NC), $4.99 (NY VA WV DE MD DC NJ PA CT RI MA NH ME VT), $5.99 (OH IN MI IL WI MN IA MO KS OK TX), $6.99 (NE SD ND CO NM WY MT ID NV UT AZ CA OR WA). AK/HI/PR/territories get no option on purpose. **Gotcha:** Medusa matches `cart.shipping_address.province` against `geo_zone.province_code`, so the storefront state field must submit `oh`, not `Ohio` — free text means zero shipping options (that was the starter's behaviour; `lib/us-states.ts` + `StateSelect` fix it). Free-shipping-at-$45 **cannot** be done in the admin Promotions tab: this version (2.21.2) exposes only customer_group / region / country / sales_channel / product* / shipping_option_type as promotion rule attributes — there is no subtotal rule. A price-set rule (`item_total gte 45`) was probed on 2026-12-15 and half-works: the option **listing** prices it free but **selecting** it charges the band rate, because the two paths build the pricing context from different cart fields (only the listing includes `item_total`). It needs a custom fulfillment provider with `price_type: calculated`. Labels manual (EasyPost / Pirate Ship) first, EasyPost "Print label" admin widget later. |
| Mobile | No mobile mockups exist in the repo (all 7 `*.dc.html` are single 1440 px artboards, verified against git history and a full filesystem search). Owner re-exports phone artboards in a few days; otherwise I draft a mobile spec from the existing zine/dossier tokens for sign-off. |

## Sequence (this is the order — don't reorder without a reason)

1. **Domain cutover → `outpaws.us`.** ✅ **DONE 2026-11-18** (TASKLOG **Phase F.1/F.2**). Grey-cloud A records for `@`, `www`, `api` → EIP `3.139.119.167`; GitHub Variables + green CI build **before** the DNS cut; box `DOMAIN=outpaws.us` + `compose pull/up`. **Interim domain: option (c) — delete it, no redirect ever** (owner decision, locked). Remaining tail: delete the two `outpaws` / `api.outpaws` A records in the `baizengroup.com` zone, delete the placeholder "Testing" product, rotate the admin password.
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
- SSH to the box pins port 22 to the owner's ISP IP, which **changes** (2026-11-18: `146.70.183.19` → `73.244.157.34`); a hung `ssh` means the security group is stale — `curl -s https://api.ipify.org` for the current one. Key: `~/.ssh/outpaws-prod.pem`, user `ubuntu@3.139.119.167`. EC2's blue "Connect" button is *not* a bypass — same blocked port. Long-term fix: SSM Session Manager (needs an `AmazonSSMManagedInstanceCore` instance role).
- Editing `deploy/.env` by hand risks typos in the middle of a cutover — take a dated copy first (`deploy/.env.bak-<date>`, never committed) and change one line at a time with `sed`.
- The `baizengroup.com` zone has an inherited **proxied wildcard `*.baizengroup.com` → `91.92.240.192`**: a half-deleted subname silently starts resolving to an unrelated machine. When retiring `outpaws` / `api.outpaws`, delete **both** records, and never touch the wildcard, `ai.`, `tv.`, `www.` or the apex in that zone.
- CI: use **Run workflow** on `master`, never "Re-run all jobs" (re-runs the pinned pre-admin-fix commit).
- Medusa stores **absolute media URLs** in the DB — set `BACKEND_PUBLIC_URL` / S3 file URL correctly *before* uploading anything.
- The prod DB and the dev DB are separate; prod has no products until step 3.
- `pg_dump` writes `COPY` blocks, not `INSERT`s — grepping for `^INSERT INTO` makes a full backup look empty.
