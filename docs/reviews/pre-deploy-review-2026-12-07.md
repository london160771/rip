# Pre-deploy review — 2026-12-07

Scope: the whole repo before Manual Stop 2 (code review, security review, deploy checklist). `npm run verify` passes after the fixes: 157 tests (server 124, client 33), 5 MongoDB tests skipped (Atlas is unreachable from the cloud build machine).

## Fixed

| # | Area | Problem | Fix |
|---|---|---|---|
| 1 | Real bets | If the user cancelled signing, or the transaction expired, the card stayed `bet_pending` forever and every retry failed with `illegal_transition`. | `POST /v1/bets/build` may rebuild a `bet_pending` card only when its last order was never sent (no signature) **and** Jupiter has no record of it (404). Any other answer refuses; a Jupiter outage fails closed. Tests added. |
| 2 | Real bets | A network error while sending or confirming was reported as "try again", which could lead to a double bet if the first transaction landed. | The client computes the signature before sending. Only a blockhash expiry counts as "did not land". Any other failure is `order_unknown`, and the signature is reported to the server, which then refuses a rebuild. Tests added. |
| 3 | Abuse | Signed-in routes (bets, positions, collection, practice, me) had no rate limit; `/v1/bets/build` calls Helius and Jupiter. | One limit for all `/v1` routes: 300 requests per minute per IP (polling uses about 34). Test added. |
| 4 | Config | A short `JWT_SECRET` was accepted in real mode. | Real mode refuses to start with a `JWT_SECRET` under 32 characters. |
| 5 | Config | Without `CLIENT_ORIGIN`, real mode started with a localhost CORS origin, so the live site would fail quietly. | Real mode refuses to start without `CLIENT_ORIGIN`. |

## Checked, no change needed

- **Sign-in:** one-time nonce bound to the wallet, deleted on use, 5-minute expiry; ed25519 check with exact key and signature lengths; JWT pinned to HS256.
- **Ownership:** bets look up the order by wallet; cash-out and claim confirm the position belongs to the signed-in wallet via Jupiter before building (safety lab #6).
- **Money:** integer micro-units; practice cash-out and settle are conditional updates (no double credit); pack quota is one atomic update.
- **Keys:** the Jupiter key is sent only in the `x-api-key` header to `api.jup.ag`, never logged or returned. Git history has no keys, connection strings or `.env` files. Only `VITE_API_URL` and `VITE_HELIUS_RPC_URL` reach the browser.
- **Injection and XSS:** Mongo queries take typed values from zod-validated input; React escapes market titles; share links are URL-encoded.
- **CORS:** a single allowed origin; auth is a bearer token, not cookies, so there is no CSRF surface.
- **Errors:** only `internal_error` is logged; responses are `{ code, message, retryable, nextAction }` with no stack traces.

## Accepted risks

- `geoip-lite` depends on an old `ip-address` with a high advisory (parsing and SSRF helpers). Rip only passes the proxy-set client IP to `lookup()`, never user strings or subnet checks, so it is not reachable. The fix is a breaking geoip-lite downgrade; left as is.
- 18 moderate advisories are in the wallet adapter packages (client only).
- `TRUST_PROXY_HOPS` must match Render's proxy count. Too high lets a client fake its IP and skip the region check (Jupiter still blocks US/KR/AU on its side). Keep the default `1` unless a Nigerian user is wrongly blocked.
- The Helius browser key is public by design; restrict it to the Vercel domain. The server uses its own key.
- Render's free plan sleeps after 15 minutes idle (first request takes about a minute). Open the site once before recording or judging.

## Deploy checklist

- [ ] Render: Blueprint from `render.yaml`, region Frankfurt, health check `/health` answers `{"ok":true,"mode":"real"}`
- [ ] Env on Render: `JUPITER_API_KEY`, `MONGODB_URI`, `JWT_SECRET` (64 random hex), `HELIUS_RPC_URL` (server key), `CLIENT_ORIGIN` (exact Vercel URL, no trailing slash), `TRUST_PROXY_HOPS=1`
- [ ] Atlas Network Access allows Render (0.0.0.0/0; Render free has no fixed IP)
- [ ] Vercel: root directory `client`; env `VITE_API_URL` (Render URL), `VITE_HELIUS_RPC_URL` (browser key, domain-restricted)
- [ ] Banner shows `REAL · SOLANA MAINNET` on the live site
- [ ] `/judge` works with no wallet
- [ ] One real $5 bet and one cash-out, both with explorer links
