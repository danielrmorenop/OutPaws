cd ~/OutPaws/deploy
docker compose cp /tmp/apply-free-shipping.ts backend:/app/apps/backend/src/scripts/apply-free-shipping.ts < /dev/null
docker compose exec -T -u root backend chmod 644 /app/apps/backend/src/scripts/apply-free-shipping.ts < /dev/null
echo "=== run ==="
docker compose exec -T backend sh -c "cd /app/apps/backend && npx medusa exec ./src/scripts/apply-free-shipping.ts" < /dev/null 2>&1 | grep -viE "^warn|deprecat" | tail -20
