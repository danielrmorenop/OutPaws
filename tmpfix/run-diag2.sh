cd ~/OutPaws/deploy
docker compose cp ~/diag-shipping-2.ts backend:/app/apps/backend/src/scripts/diag-shipping-2.ts >/dev/null 2>&1
docker compose exec -T -u root backend chmod 644 /app/apps/backend/src/scripts/diag-shipping-2.ts < /dev/null
docker compose exec -T backend sh -c "cd /app/apps/backend && npx medusa exec ./src/scripts/diag-shipping-2.ts" > /tmp/diag.log 2>&1 < /dev/null
docker compose exec -T backend rm -f /app/apps/backend/src/scripts/diag-shipping-2.ts < /dev/null
rm -f ~/diag-shipping-2.ts
echo "lines: $(wc -l < /tmp/diag.log)"
grep -oE 'module match [a-z]+:? ?[^"]{0,90}|opt Ground [^"]{0,240}' /tmp/diag.log | tail -10
echo "--- errors ---"
grep -oiE 'error[^"]{0,120}' /tmp/diag.log | tail -4
