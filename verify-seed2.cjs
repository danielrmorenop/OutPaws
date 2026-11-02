/* Name-agnostic: dump region + shipping_option rows (all columns). */
const pg = require("c:/Users/Owner/Documents/OutPaws/my-store-backend/outpaws/node_modules/pg");
const c = new pg.Client({
  host: "localhost",
  user: "postgres",
  password: "Fre3b@ndz",
  database: "outpaws_seedtest",
});
(async () => {
  await c.connect();
  const r1 = await c.query(`SELECT * FROM region`);
  console.log("== REGION (" + r1.rows.length + ") ==");
  r1.rows.forEach((x) => console.log(JSON.stringify(x)));
  const r2 = await c.query(`SELECT * FROM shipping_option`);
  console.log("\n== SHIPPING_OPTION (" + r2.rows.length + ") ==");
  r2.rows.forEach((x) => console.log(JSON.stringify(x)));
  await c.end();
  process.exit(0);
})().catch((e) => {
  console.error("FATAL", e.message);
  process.exit(1);
});