cd ~/OutPaws/deploy
docker compose cp ~/diag-shipping-2.ts backend:/app/apps/backend/src/scripts/diag-shipping-2.ts >/dev/null 2>&1
docker compose exec -T -u root backend chmod 644 /app/apps/backend/src/scripts/diag-shipping-2.ts
docker compose exec -T backend sh -c "cd /app/apps/backend && npx medusa exec ./src/scripts/diag-shipping-2.ts" > /tmp/diag.log 2>&1
docker compose exec -T backend rm -f /app/apps/backend/src/scripts/diag-shipping-2.ts
rm -f ~/diag-shipping-2.ts
grep -oE 'module match [a-z]+: [^"]{0,80}|module match [a-z]+ threw: [^"]{0,120}|opt Ground [^"]{0,260}' /tmp/diag.log | tail -12
