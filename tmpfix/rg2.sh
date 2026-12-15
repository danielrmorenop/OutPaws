cd ~/OutPaws/deploy
Q() { docker compose exec -T postgres psql -U outpaws -d outpaws -t -A -F'|' -c "$1" < /dev/null; }
echo "A count:"; Q "select count(*) from region_country where deleted_at is null;"
echo "B is us present:"; Q "select coalesce(string_agg(iso_2, ','), 'NONE') from region_country where deleted_at is null and iso_2 in ('us','ca','mx','gb');"
echo "C sample:"; Q "select coalesce(string_agg(iso_2, ','), 'NONE') from (select iso_2 from region_country where deleted_at is null order by name limit 12) x;"
