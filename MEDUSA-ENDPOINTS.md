# Medusa Store Endpoint Map (Verified)

> Verified against the installed `@medusajs/medusa` package at
> `my-store-backend/outpaws/node_modules/@medusajs/medusa/dist/api/store/`.
> Only routes with a real `route.js` handler are listed; HTTP methods were read
> from each handler's exports. Paths are relative to the store API base
> (`/store`).

## Page → endpoint map

| Page | Data needed | Verified endpoint(s) | Source file (rel. to `dist/api/store/`) |
|------|-------------|----------------------|------------------------------------------|
| **Archive** | Catalogue + filters | `GET /store/products` | `products/route.js` |
| | Collections / groups | `GET /store/collections` | `collections/route.js` |
| **PDP** | Single product | `GET /store/products/:id` (variants via `?fields=*variants`) | `products/[id]/route.js` |
| | Single variant | `GET /store/product-variants/:id` | `product-variants/[id]/route.js` |
| | Related products | `GET /store/products` filtered by `categories[id]` / collection | `products/route.js` |
| **Homepage** | Featured / new | `GET /store/products` (filters) | `products/route.js` |
| | Hero collections | `GET /store/collections` | `collections/route.js` |
| **Cart** | Create / read cart | `POST /store/carts` · `GET /store/carts/:id` | `carts/route.js`, `carts/[id]/route.js` |
| | Add item | `POST /store/carts/:id/line-items` | `carts/[id]/line-items/route.js` |
| | Update / remove line | `POST` / `DELETE /store/carts/:id/line-items/:line_id` | `carts/[id]/line-items/[line_id]/route.js` |
| | Apply / remove promo | `POST` / `DELETE /store/carts/:id/promotions` | `carts/[id]/promotions/route.js` |
| | Recalc taxes | `POST /store/carts/:id/taxes` | `carts/[id]/taxes/route.js` |
| **Checkout** | Shipping method | `POST /store/carts/:id/shipping-methods` | `carts/[id]/shipping-methods/route.js` |
| | Payment session | `POST /store/payment-collections/:id/payment-sessions` | `payment-collections/[id]/payment-sessions/route.js` |
| | Place order | `POST /store/carts/:id/complete` | `carts/[id]/complete/route.js` |
| | Providers | `GET /store/payment-providers` | `payment-providers/route.js` |
| **Profile** | Account | `GET` / `POST /store/customers/me` | `customers/me/route.js` |
| | Register | `POST /store/customers` | `customers/route.js` |
| | Address book | `GET` / `POST /store/customers/me/addresses` | `customers/me/addresses/route.js` |
| | Single address | `GET` / `POST` / `DELETE /store/customers/me/addresses/:address_id` | `customers/me/addresses/[address_id]/route.js` |
| | Order history | `GET /store/orders` · `GET /store/orders/:id` | `orders/route.js`, `orders/[id]/route.js` |
| **Manifesto** | Newsletter | ⚠️ No built-in endpoint — see note below | — |

## Reference: all verified store routes

| Endpoint | Methods | Source file |
|----------|---------|-------------|
| `/store/products` | GET | `products/route.js` |
| `/store/products/:id` | GET | `products/[id]/route.js` |
| `/store/collections` | GET | `collections/route.js` |
| `/store/product-variants/:id` | GET | `product-variants/[id]/route.js` |
| `/store/carts` | POST | `carts/route.js` |
| `/store/carts/:id` | GET, POST | `carts/[id]/route.js` |
| `/store/carts/:id/line-items` | POST | `carts/[id]/line-items/route.js` |
| `/store/carts/:id/line-items/:line_id` | POST, DELETE | `carts/[id]/line-items/[line_id]/route.js` |
| `/store/carts/:id/shipping-methods` | POST | `carts/[id]/shipping-methods/route.js` |
| `/store/carts/:id/promotions` | POST, DELETE | `carts/[id]/promotions/route.js` |
| `/store/carts/:id/taxes` | POST | `carts/[id]/taxes/route.js` |
| `/store/carts/:id/complete` | POST | `carts/[id]/complete/route.js` |
| `/store/carts/:id/customer` | GET, POST | `carts/[id]/customer/route.js` |
| `/store/payment-providers` | GET | `payment-providers/route.js` |
| `/store/payment-collections/:id/payment-sessions` | POST | `payment-collections/[id]/payment-sessions/route.js` |
| `/store/orders` | GET | `orders/route.js` |
| `/store/orders/:id` | GET | `orders/[id]/route.js` |
| `/store/customers` | POST | `customers/route.js` |
| `/store/customers/me` | GET, POST | `customers/me/route.js` |
| `/store/customers/me/addresses` | GET, POST | `customers/me/addresses/route.js` |
| `/store/customers/me/addresses/:address_id` | GET, POST, DELETE | `customers/me/addresses/[address_id]/route.js` |
| `/store/search` | POST | `search/route.js` |

## ⚠️ Corrections vs. original Section 5

1. `GET /store/products/collections` → `GET /store/collections` (no `products/collections` route exists).
2. `/store/products/:id/variants` → `GET /store/product-variants/:id`, or the `variants` relation on the product.
3. `/store/promo-codes` → promo codes are applied/removed via `POST`/`DELETE /store/carts/:id/promotions`.
4. `POST /store/payment-sessions` → `POST /store/payment-collections/:id/payment-sessions`.
5. `POST /store/orders` (to place an order) → `POST /store/carts/:id/complete`. `/store/orders` is GET-only (order history).
6. `/store/me` → `GET`/`POST /store/customers/me`.

## ⚠️ Not found in the installed package

- **`POST /store/subscribers`** — no `subscribers` route exists in `dist/api/store/` (the subscribers routes live under the *admin* API only), and the store starter has no `newsletter` route. The Manifesto newsletter form therefore needs a **custom store API route** (e.g. `/store/api/newsletter`) or a newsletter module. Flag this as a follow-up, not a built-in.
