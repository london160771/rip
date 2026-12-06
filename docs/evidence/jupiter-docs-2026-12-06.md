# Jupiter Prediction API — docs read, 2026-12-06

Source: `https://developers.jup.ag/docs/llms.txt` and the Markdown pages it links (`prediction/index.md`, `open-positions.md`, `manage-positions.md`, `claim-payouts.md`, API reference for create-order, get-order-status, get-positions, close-position, claim-position, execute). Read at about 13:15 UTC.

Quotes that changed the build:

- Guide index: "Kalshi markets are legacy: new buys are rejected with kalshi_buys_disabled." → pool is Polymarket only.
- `prediction/index.md`: "Buy orders from United States, South Korea and Australia IP addresses are rejected with the `unsupported_region` error code" → AU added to our block list.
- `prediction/index.md`: "Sign the transaction with the user's wallet and submit it, either to `POST /execute` with the build's `execution.context` or through your own RPC." → we send through Helius.
- `open-positions.md`: statuses `created`, `partiallyfilled`, `filled`, `failed`; "Polling immediately after submitting the transaction might return a `pending` status or a `no order history found` error."
- `open-positions.md` example sends with `maxRetries: 0, skipPreflight: true` and confirms with `blockhash` + `lastValidBlockHeight`.
- `get-positions` schema: money fields are micro-USD **strings** (`contractsMicro`, `totalCostUsd`, `valueUsd`, `sellPriceUsd`, `payoutUsd`, `claimedUsd`); `claimable`, `claimed` booleans; `marketMetadata` holds `title`, `status`, `result`, `closeTime`.
- `claim-payouts.md`: unclaimed winners are auto-claimed by the keeper network after 24 h; some markets settle automatically and need no claim.

These shapes are from docs only. The recorded fixtures in `server/fixtures/jupiter/` that use them are hand-built from these schemas (marked `"_source": "docs-shape"`), not live responses. Replace them with live recordings at Manual Stop 2.
