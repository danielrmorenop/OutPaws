/* Field-level verification of the seed result in the scratch DB. */
const pg = require("c:/Users/Owner/Documents/OutPaws/my-store-backend/outpaws/node_modules/pg");
const c = new pg.Client({
  host: "localhost",
  user: "postgres",
  password: "Fre3b@ndz",
  database: "outpaws_seedtest",
});
(async () => {
  await c.connect();
  const q = async (label, sql) => {
    try {
      const r = await c.query(sql);
      console.log(`\n## ${label} (${r.rows.length})`);
      r.rows.forEach((x) => console.log("  " + JSON.stringify(x)));
    } catch (e) {
      console.log(`\n## ${label} -> ERROR: ${e.message}`);
    }
  };
  await q("REGION", `SELECT id,name,code,currency_code FROM region ORDER BY name`);
  await q("REGION_COUNTRY (per region)", `SELECT region_id, count(*) n FROM region_country GROUP BY region_id`);
  await q("STORE", `SELECT id,name FROM store`);
  await q("STORE_CURRENCY", `SELECT store_id, currency_code, is_default FROM store_currency ORDER BY is_default DESC`);
  await q("SALES_CHANNEL", `SELECT id,name FROM sales_channel`);
  await q("STOCK_LOCATION", `SELECT id,name FROM stock_location`);
  await q("FULFILLMENT_SET", `SELECT id,name,type FROM fulfillment_set`);
  await q("SHIPPING_OPTION", `SELECT id,name,provider_id,type_code FROM shipping_option`);
  await q("API_KEY", `SELECT id,title,type FROM api_key`);
  await q("PRODUCT (expect 0)", `SELECT id,title FROM product`);
  await q("TAX_REGION", `SELECT country_code, provider_id FROM tax_region`);
  await q("SCRIPT_MIGRATIONS", `SELECT script_name, finished_at FROM script_migrations ORDER BY script_name`);
  await c.end();
  process.exit(0);
})().catch((e) => {
  console.error("FATAL", e);
  process.exit(1);
});