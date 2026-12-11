# Security policy

- Secrets must remain in server-side environment variables. Never commit .env.local, Supabase service-role keys, Mercado Pago access tokens, webhook signatures, or admin tokens.
- Do not use NEXT_PUBLIC_ for private credentials.
- Admin access is protected by a signed, HttpOnly, SameSite=Strict cookie. Set RAYO_ADMIN_TOKEN to a random secret with at least 32 characters.
- Database tables have RLS enabled and no public anon/authenticated grants. Server routes use the Supabase service role and must validate every input.
- Prices and inventory are re-read on the server before a payment order is created.
- Mercado Pago webhooks must pass HMAC signature verification and the order status must be queried server-to-server before an order is marked paid.
- The checkout is unavailable until Supabase, Mercado Pago, HTTPS public URL and shipping configuration are present.
- Orders expire after 30 minutes. A separately protected cron endpoint re-queries old orders with Mercado Pago to release or commit reserved stock when notifications were missed; keep `RAYO_CRON_SECRET` private.
- Rate limiting, alerting, backups, audit logs and a managed WAF should be configured before production traffic.
- Report vulnerabilities privately to the site owner. Do not post credentials or personally identifiable information in issues.
