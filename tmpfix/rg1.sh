cd ~/OutPaws/deploy
Q() { docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -F'|' -c "$1" < /dev/null; }
echo "A regions:"; Q "select id || ' ' || name || ' currency=' || currency_code from region where deleted_at is null;"
echo "B region_country cols:"; Q "select string_agg(column_name, ', ') from information_schema.columns where table_name='region_country';"
echo "C links:"; Q "select region_id || ' -> ' || string_agg(column1, ',') from (select region_id, country_code as column1 from region_country) x group by region_id;"
