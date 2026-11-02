/*
 * Survey every database on the local Postgres server:
 *   - list of databases
 *   - table count per db
 *   - region / region_country / tax_rate / product counts where present
 */
const pg = require("c:/Users/Owner/Documents/OutPaws/my-store-backend/outpaws/node_modules/pg");

function q(client, sql) {
  return client.query(sql);
}

(async () => {
  const base = { host: "localhost", user: "postgres", password: "Fre3b@ndz" };
  const admin = new pg.Client({ ...base, database: "postgres" });
  await admin.connect();

  const dbs = await q(admin, "SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY datname");
  console.log("== Databases ==");
  for (const d of dbs.rows) console.log("  - " + d.datname);

  for (const d of dbs.rows) {
    const db = new pg.Client({ ...base, database: d.datname });
    try {
      await db.connect();
      const tables = await q(db, "SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='public'");
      let line = "\n== " + d.datname + " ==  tables=" + tables.rows[0].n;
      if (tables.rows[0].n > 0) {
        const hasRegion = await q(db, "SELECT to_regclass('public.region') AS r");
        if (hasRegion.rows[0].r) {
          const r = await q(db, "SELECT count(*)::int n FROM region");
          line += "  region=" + r.rows[0].n;
          const rc = await q(db, "SELECT to_regclass('public.region_country') AS r");
          if (rc.rows[0].r) {
            const rcn = await q(db, "SELECT count(*)::int n FROM region_country");
            line += "  region_country=" + rcn.rows[0].n;
          }
          const tax = await q(db, "SELECT to_regclass('public.tax_rate') AS r");
          if (tax.rows[0].r) {
            const t = await q(db, "SELECT count(*)::int n FROM tax_rate");
            line += "  tax_rate=" + t.rows[0].n;
          }
          const prod = await q(db, "SELECT to_regclass('public.product') AS r");
          if (prod.rows[0].r) {
            const p = await q(db, "SELECT count(*)::int n FROM product");
            line += "  product=" + p.rows[0].n;
          }
        }
      }
      console.log(line);
      await db.end();
    } catch (e) {
      console.log("\n== " + d.datname + " ==  (connect error: " + e.message + ")");
      try { await db.end(); } catch (_) {}
    }
  }

  await admin.end();
  process.exit(0);
})().catch((e) => {
  console.error("FATAL", e);
  process.exit(1);
});
