cd ~/OutPaws/deploy
PK=$(grep '^NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=' .env | cut -d= -f2-)
RID=$(docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -c "select id from region where deleted_at is null limit 1;" < /dev/null)
VID=$(docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -c "select v.id from product_variant v join product p on p.id=v.product_id where p.handle='steak' and v.deleted_at is null limit 1;" < /dev/null)
docker compose exec -T -e PK="$PK" -e RID="$RID" -e VID="$VID" backend node -e '
const B = "http://localhost:9000";
const H = { "content-type": "application/json", "x-publishable-api-key": process.env.PK };
const j = async (url, opts = {}) => {
  const r = await fetch(B + url, { ...opts, headers: { ...H, ...(opts.headers || {}) } });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
const addr = (province) => ({ country_code: "us", province, first_name: "T", last_name: "B", address_1: "1 T St", city: "TV", postal_code: "33101", phone: "3055551234" });
(async () => {
  const { body } = await j("/store/carts", { method: "POST", body: JSON.stringify({ region_id: process.env.RID }) });
  const id = body.cart.id;
  await j(`/store/carts/${id}/line-items`, { method: "POST", body: JSON.stringify({ variant_id: process.env.VID, quantity: 1 }) });
  for (const p of ["fl", "ga", "ny", "me", "vt", "tx", "oh", "ca", "wa", "Ohio", "ak", "hi"]) {
    const up = await j(`/store/carts/${id}`, { method: "POST", body: JSON.stringify({ shipping_address: addr(p) }) });
    if (up.status !== 200) { console.log(String(p).padEnd(6), "address update failed", up.status, (up.body.message || "")); continue; }
    const { body: o } = await j(`/store/shipping-options?cart_id=${id}`);
    const opts = o.shipping_options || [];
    console.log(String(p).padEnd(6), "|", opts.length
      ? opts.map((s) => "$" + (s.calculated_price?.calculated_amount ?? s.amount ?? "?")).join(", ")
      : "NO OPTIONS");
  }
  await j(`/store/carts/${id}`, { method: "POST", body: JSON.stringify({ shipping_address: addr("ca") }) });
  const { body: o } = await j(`/store/shipping-options?cart_id=${id}`);
  const opt = (o.shipping_options || [])[0];
  await j(`/store/carts/${id}`, { method: "POST", body: JSON.stringify({ email: "test@outpaws.us" }) });
  const { body: sel } = await j(`/store/carts/${id}/shipping-methods`, { method: "POST", body: JSON.stringify({ option_id: opt.id }) });
  const c = sel.cart || {};
  console.log("CA checkout totals: items $" + c.subtotal + " | shipping $" + c.shipping_total + " | total $" + c.total);
})();
' < /dev/null
