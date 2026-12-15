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
const addr = (province) => ({ country_code: "US", province, first_name: "T", last_name: "B", address_1: "1 T St", city: "TV", postal_code: "33101", phone: "3055551234" });
(async () => {
  const { body } = await j("/store/carts", { method: "POST", body: JSON.stringify({ region_id: process.env.RID }) });
  const id = body.cart.id;
  await j(`/store/carts/${id}/line-items`, { method: "POST", body: JSON.stringify({ variant_id: process.env.VID, quantity: 1 }) });
  for (const p of ["fl", "ny", "tx", "ca", "oh", "Ohio", "ak"]) {
    await j(`/store/carts/${id}`, { method: "POST", body: JSON.stringify({ shipping_address: addr(p) }) });
    const { body: f } = await j(`/store/carts/${id}?fields=+shipping_methods.name,+shipping_methods.amount,%2Btotal`);
    const c = f.cart || {};
    const sm = c.shipping_methods || [];
    console.log(String(p).padEnd(6), "total $" + (c.total ?? "?"), "|", sm.length ? sm.map((s) => s.name + " $" + s.amount).join(", ") : "NO OPTIONS");
  }
  console.log("cart:", id);
})();
' < /dev/null
