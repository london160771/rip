# Jupiter categories and history — 2026-12-07

Checked from the cloud environment without an API key.

## Category pools
`GET https://api.jup.ag/prediction/v1/events?category=<id>&includeMarkets=true&start=0&end=60`

| Category | Events | Open markets (first page) |
|---|---|---|
| sports | 8 | 27 |
| crypto | 7 | 24 |
| politics | 7 | 13 |

Mixed keeps `filter=trending`. The responses were trimmed (market ids that also appear in `markets.json` removed, unused fields dropped) and saved as `server/fixtures/markets-by-category.json` for DEMO MODE and tests.

## History (docs)
- `GET /history?ownerPubkey=<wallet>` requires `ownerPubkey`.
- Events carry `eventType` (`order_created`, `order_filled`, `order_failed`, `order_closed`, `payout_claimed`, `position_updated`, `position_lost`), `positionPubkey`, `isBuy` and `realizedPnl` (i64 string, micro USDC).
- Closed positions return "Position not found" from `/positions`, so history is the only source for settled real profit.
- `server/fixtures/jupiter/history.json` follows the docs shape. Record a live response after the first real bet (Manual Stop 2).
