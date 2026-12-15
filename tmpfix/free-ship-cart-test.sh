#!/usr/bin/env bash
# Throwaway Store API smoke test for the free-at-$45 shipping probe.
# Run on the production box: bash ~/free-ship-cart-test.sh <province> <qty-per-cart>
set -u
API="https://api.outpaws.us"
ENVF="$HOME/OutPaws/deploy/.env"
PROVINCE="${1:-fl}"
QTY="${2:-4}"

PK="$(grep -oE 'pk_[A-Za-z0-9]+' "$ENVF" | head -1)"
if [ -z "$PK" ]; then echo "no publishable key in $ENVF"; exit 1; fi
H="x-publishable-api-key: $PK"

j() { jq -r "$@"; }

REGION="$(curl -sS "$API/store/regions" -H "$H" | jq -r '.regions[0].id')"
VAR="$(curl -sS "$API/store/products?handle=steak&fields=id,variants.id" -H "$H" | jq -r '.products[0].variants[0].id')"
echo "region=$REGION variant=$VAR"

CART="$(curl -sS -X POST "$API/store/carts" -H "$H" -H 'content-type: application/json' \
  -d "{\"region_id\":\"$REGION\",\"items\":[{\"variant_id\":\"$VAR\",\"quantity\":$QTY}]}" | jq -r '.cart.id')"
echo "cart=$CART"

curl -sS -X POST "$API/store/carts/$CART" -H "$H" -H 'content-type: application/json' \
  -d "{\"shipping_address\":{\"country_code\":\"us\",\"province\":\"$PROVINCE\",\"city\":\"Miami\",\"postal_code\":\"33132\",\"first_name\":\"Test\",\"last_name\":\"Buyer\",\"address_1\":\"1 Main St\"}}" \
  | jq -r '{subtotal, item_total, shipping_total, total}'

echo "--- listed options for this cart ---"
curl -sS "$API/store/shipping-options?cart_id=$CART" -H "$H" \
  | jq -r '.shipping_options[] | [.id, .service_zone_id // "-", (.calculated_price.calculated_amount // "no-calc"), (.amount // "-"), .data.code // "-"] | @tsv'
OPT="$(curl -sS "$API/store/shipping-options?cart_id=$CART" -H "$H" | jq -r '.shipping_options[0].id')"

echo "--- select option $OPT, then read the cart back ---"
curl -sS -X POST "$API/store/carts/$CART/shipping-methods" -H "$H" -H 'content-type: application/json' \
  -d "{\"option_id\":\"$OPT\"}" \
  | jq -r '{sub_total, shipping_total, total, shipping: [.shipping_methods[]? | {amount, shipping_option_id}]}'

echo "CART_ID=$CART"
