cd ~/OutPaws/deploy
echo "--- before ---"
docker images --format '{{.Repository}}:{{.Tag}} created={{.CreatedAt}}' | grep -E 'ghcr' | head -4
echo "--- pull ---"
timeout 420 docker compose pull 2>&1 | tail -4
echo "--- after ---"
docker images --format '{{.Repository}}:{{.Tag}} created={{.CreatedAt}} id={{.ID}}' | grep -E 'ghcr' | head -4
