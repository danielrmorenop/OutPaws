cd ~/OutPaws/deploy
Q() { docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -F'|' -c "$1" < /dev/null; }
echo "A cart addresses:"
Q "select c.id || ' prov=' || coalesce(a.province_code,'NULL') || ' cc=' || coalesce(a.country_code,'NULL') || ' created=' || to_char(c.created_at,'HH24:MI') from cart c left join cart_address a on a.cart_id = c.id and a.customer_id is null where c.deleted_at is null order by c.created_at desc limit 6;"
echo "B cart shipping_methods rows:"
Q "select count(*) from cart_shipping_method;"
