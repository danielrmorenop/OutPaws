/*
 * Reset the scratch database to a clean, empty slate.
 *   - terminates any live connections to it
 *   - DROP DATABASE IF EXISTS outpaws_seedtest
 *   - CREATE DATABASE outpaws_seedtest
 * This is local-dev only (localhost Postgres). Run before `medusa db:migrate`
 * so the seed test starts from a fully clean database.
 */
const pg = require("c:/Users/Owner/Documents/OutPaws/my-store-backend/outpaws/node_modules/pg");

const DB = "outpaws_seedtest";

(async () => {
  const base = { host: "localhost", user: "postgres", password: "Fre3b@ndz", database: "postgres" };
  const c = new pg.Client(base);
  await c.connect();

  await c.query(
    "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid <> pg_backend_pid()",
    [DB]
  );
  await c.query("DROP DATABASE IF EXISTS " + DB);
  await c.query("CREATE DATABASE " + DB);

  const chk = await c.query("SELECT datname FROM pg_database WHERE datname=$1", [DB]);
  console.log("Recreated scratch DB:", chk.rows[0].datname);

  await c.end();
  process.exit(0);
})().catch((e) => {
  console.error("FATAL", e);
  process.exit(1);
});
