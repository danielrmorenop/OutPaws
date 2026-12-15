cd ~/OutPaws/deploy
docker compose exec -T postgres psql -U outpaws -d outpaws -c "select column_name, data_type from information_schema.columns where table_name='cart_address' order by ordinal_position;" < /dev/null
