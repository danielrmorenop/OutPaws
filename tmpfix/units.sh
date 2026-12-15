cd ~/OutPaws/deploy
Q() { docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -F'|' -c "$1" < /dev/null; }
echo "A prices:"; Q "select p.id || ' amount=' || p.amount || ' raw=' || coalesce(p.raw_amount::text,'-') || ' cur=' || p.currency_code || ' rules=' || p.rules_count || ' list=' || coalesce(p.price_list_id::text,'none') from price p join shipping_option_price_set s on s.price_set_id = p.price_set_id order by p.created_at;"
echo "B cart item_total:"; Q "select id || ' item_total=' || coalesce(item_total::text,'-') || ' raw=' || coalesce(raw_item_total::text,'-') from cart order by created_at desc limit 2;"
echo "C price sets for our options:"; Q "select s.shipping_option_id || ' -> ' || s.price_set_id from shipping_option_price_set s join shipping_option o on o.id = s.shipping_option_id where o.deleted_at is null;"
echo "D price lists:"; Q "select coalesce(string_agg(title || ' type=' || type || ' rules=' || rules_count::text, ' ; '), 'none') from price_list where deleted_at is null;"
