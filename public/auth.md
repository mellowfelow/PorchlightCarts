# Authentication & Access Policy — Porchlight Carts

- Public Storefront, Catalog APIs (`/api/products/`, `/api/categories/`, `/api/search/`, `/api/mcp/`, `/api/acp/catalog/`, `/api/ucp/services/`): No authentication required (read-only).
- Customer Order & Enquiry Submission (`POST /api/contact/`): Public form submission with server-side validation and honeypot protection.
- Customer Payment Sheet (`/order/payment-details/?order=<ORDER_ID>`): Public read scoped strictly by unique order reference token.
- Staff Reply Portal (`/admin/*` and `/api/admin/*`): Passcode-gated via server-only `X-Admin-Passcode` header. Disallowed in `robots.txt`.
