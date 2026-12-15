cd ~/OutPaws/deploy
echo "before:"
docker images --format '{{.Repository}}:{{.Tag}} created={{.CreatedAt}} id={{.ID}}' | grep -E 'storefront|backend' | head -4
sleep 300
echo "--- pull ---"
docker compose pull 2>&1 | tail -3
echo "after:"
docker images --format '{{.Repository}}:{{.Tag}} created={{.CreatedAt}} id={{.ID}}' | grep -E 'storefront|backend' | head -4
