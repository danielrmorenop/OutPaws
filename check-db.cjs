console.log('STEP: start');
const pg = require('c:/Users/Owner/Documents/OutPaws/my-store-backend/outpaws/node_modules/pg');
console.log('STEP: pg loaded');
const c = new pg.Client({ connectionString: 'postgresql://postgres:Fre3b%40ndz@localhost:5432/outpaws_seedtest' });
(async () => {
  console.log('STEP: connecting');
  await c.connect();
  console.log('STEP: querying tables');
  const t = await c.query(`SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY 1`);
  console.log('TABLE COUNT:', t.rows.length);
  const names = t.rows.map((x) => x.table_name);
  const has = (n) => names.includes(n);
  console.log('KEY TABLES PRESENT:', ['region', 'region_country', 'stock_location', 'fulfillment_set', 'shipping_option', 'tax_region', 'tax_provider', 'product', 'migrations', 'migration_data'].filter(has).join(', '));
  if (has('region')) {
    const q = (sql) => c.query(sql).then((r) => r.rows[0]);
    console.log('REGION:', JSON.stringify(await q(`SELECT count(*) regions, sum(CASE WHEN code='USD' THEN 1 ELSE 0 END) usd FROM region`)));
    console.log('REGION_COUNTRY:', JSON.stringify(await q(`SELECT count(*) n FROM region_country`)));
    console.log('STOCK_LOCATION:', JSON.stringify(await q(`SELECT count(*) n FROM stock_location`)));
    console.log('FULFILLMENT_SET:', JSON.stringify(await q(`SELECT count(*) n FROM fulfillment_set`)));
    console.log('SHIPPING_OPTION:', JSON.stringify(await q(`SELECT count(*) n FROM shipping_option`)));
    console.log('TAX_REGION:', JSON.stringify(await q(`SELECT count(*) n FROM tax_region`)));
    console.log('TAX_PROVIDER:', JSON.stringify(await q(`SELECT count(*) n FROM tax_provider`)));
    console.log('PRODUCT:', JSON.stringify(await q(`SELECT count(*) n FROM product`)));
    const mig = await q(`SELECT count(*) n, max(created_at) last FROM migrations`);
    console.log('MIGRATIONS:', JSON.stringify(mig));
  }
  await c.end();
})().catch((e) => { console.log('ERR', e.message); process.exit(1); });

