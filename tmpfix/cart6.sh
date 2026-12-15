cd ~/OutPaws/deploy
PK=$(grep '^NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=' .env | cut -d= -f2-)
RID=$(docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -c "select id from region where deleted_at is null limit 1;" < /dev/null)
docker compose exec -T -e PK="$PK" -e RID="$RID" backend node -e '
const B = "http://localhost:9000";
const H = { "content-type": "application/json", "x-publishable-api-key": process.env.PK };
const j = async (url, opts = {}) => {
  const r = await fetch(B + url, { ...opts, headers: { ...H, ...(opts.headers || {}) } });
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
(async () => {
  const { body } = await j("/store/carts", { method: "POST", body: JSON.stringify({ region_id: process.env.RID }) });
  const id = body.cart.id;
  const r = await j(`/store/carts/${id}`, {
    method: "POST",
    body: JSON.stringify({ shipping_address: { country_code: "US", province: "hi", first_name: "T", last_name: "B", address_1: "1 T St", city: "TV", postal_code: "96815", phone: "8085551234" } }),
  });
  const a = (r.body.cart || {}).shipping_address;
  console.log("status", r.status, "| saved address:", a ? JSON.stringify({ cc: a.country_code, province: a.province, city: a.city }) : "NONE");
  if (!a) console.log("response:", JSON.stringify(r.body).slice(0, 400));
  console.log("CARTID=" + id);
})();
' < /dev/null
