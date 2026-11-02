/* Drop the scratch test DB (cleanup after seed verification). */
const pg = require("c:/Users/Owner/Documents/OutPaws/my-store-backend/outpaws/node_modules/pg");
const DB = "outpaws_seedtest";
(async () => {
  const c = new pg.Client({
    host: "localhost",
    user: "postgres",
    password: "Fre3b@ndz",
    database: "postgres",
  });
  await c.connect();
  await c.query(
    "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname=$1 AND pid <> pg_backend_pid()",
    [DB]
  );
  await c.query("DROP DATABASE IF EXISTS " + DB);
  const r = await c.query("SELECT datname FROM pg_database WHERE datname=$1", [DB]);
  console.log("Exists after drop:", r.rows.length ? r.rows[0].datname : "(gone)");
  await c.end();
  process.exit(0);
})().catch((e) => {
  console.error("FATAL", e);
  process.exit(1);
});