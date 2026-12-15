cd ~/OutPaws/deploy
Q() { docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -F'|' -c "$1" < /dev/null; }
echo "A price_set rows for our options:"; Q "select ps.id || ' ctx=' || coalesce(ps.context::text,'NULL') || ' name=' || coalesce(ps.name,'-') || ' ext=' || coalesce(ps.external_id,'-') from price_set ps join shipping_option_price_set s on s.price_set_id = ps.id;"
echo "B price_set columns:"; Q "select string_agg(column_name, ', ') from information_schema.columns where table_name = 'price_set';"
echo "C price rows with rules:"; Q "select count(*) from price_rule;"
