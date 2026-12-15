cd ~/OutPaws/deploy
Q() { docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -F'|' -c "$1" < /dev/null; }
echo "A carts:"
Q "select c.id || ' addr=' || coalesce(c.shipping_address_id,'NONE') from cart c where c.deleted_at is null order by c.created_at desc limit 4;"
echo "B address rows:"
Q "select id || ' cc=' || coalesce(country_code,'-') || ' prov=' || coalesce(province_code,'-') from cart_address order by created_at desc limit 6;"
