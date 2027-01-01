# Assignment 06 - GadgetHub Market Comparison Agent

An Express API that recommends products from the internal inventory of a fictional electronics store, **GadgetHub**, and
compares GadgetHub's price (including active store offers) against what the wider web says. The agent uses a **manual
tool-calling loop** with three tools: two over internal data and one Tavily web search.

## Requirements

- Node.js 20 or newer
- `GOOGLE_API_KEY` (Google AI Studio) and `TAVILY_API_KEY` (tavily.com)

## Setup

```bash
cd assignment-06-market-comparison-agent
npm install
cp .env.example .env      # then put your real keys in .env
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GOOGLE_API_KEY` | yes | none | Gemini API key |
| `TAVILY_API_KEY` | yes | none | Tavily search key |
| `LLM_MODEL` | no | `gemini-3.5-flash-lite` | Model id |
| `PORT` | no | `4006` | HTTP port |
| `LLM_TIMEOUT_MS` | no | `60000` | Abort a model call after this long |

## Run

```bash
npm start        # node server.js
npm run dev      # node --watch server.js
```

Then try the requests in [`tests/sample-requests.md`](tests/sample-requests.md).

## Endpoints

### `GET /v1/health`

```json
{ "success": true, "status": "up", "uptime": 12.34 }
```

### `POST /v1/shop/compare`

| Field | Type | Rules |
| --- | --- | --- |
| `productNeed` | string | required, 5-300 characters |
| `budget` | number | required, greater than 0 (INR), at most 10,000,000 |
| `priorities` | string[] | optional, up to 5 strings of 2-60 characters |

Example request:

```bash
curl -s -X POST http://localhost:4006/v1/shop/compare \
  -H "Content-Type: application/json" \
  -d '{"productNeed":"A phone with a great camera and a battery that lasts two days","budget":40000,"priorities":["camera","battery life"]}'
```

Example success response (HTTP 200; text, prices and sources will differ on every run):

```json
{
  "success": true,
  "response": "Best pick: Redmi Note 14 Pro+ 5G ...\n- GadgetHub: list INR 29,999, best offer ... effective INR 28,499, 12 months warranty, in stock.\n- Market: about INR 29,999 (https://example.com/...) -> GadgetHub is similar/cheaper ...",
  "meta": { "model": "gemini-3.5-flash-lite", "latencyMs": 14250, "toolsUsed": ["query_inventory", "get_store_offers", "web_market_search"] }
}
```

`meta.toolsUsed` lists tool **names** only. Raw tool calls and tool messages are never exposed.

### Error responses

| HTTP | `error.code` | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Body fails Zod validation, is missing, or is malformed JSON. `fields` lists each problem. |
| 404 | `NOT_FOUND` | Unknown route or method. |
| 413 | `PAYLOAD_TOO_LARGE` | Body larger than 50 KB. |
| 502 | `UPSTREAM_AI_ERROR` | Gemini failed or timed out, or the final answer was empty. A failing web search does not cause 502 by itself: the agent reports "market price not confirmed". |
| 500 | `INTERNAL_ERROR` | Unexpected server bug. |

## Data

- `src/data/inventory.js`: 12 products (4 smartphones, 3 smartwatches, 3 earbuds, 2 tablets) with `sku`, `title`, `brand`,
  `priceINR`, `keyFeatures`, `warrantyMonths`, `inStock`. Two items are out of stock on purpose.
- `src/data/offers.js`: 11 active offers (bank discounts, exchange bonuses, coupons, free gifts). Expiry dates are rolling (counted
  from server start) so the demo always has live offers.

Product titles are familiar models but the prices and stock levels are **fictional demo data**; they are not meant to equal real market prices.

## Tools

| Tool | Arguments | Result |
| --- | --- | --- |
| `query_inventory` | `{ type?, budgetMax?, brand? }` (`type`: smartphone, smartwatch, earbuds, tablet) | matching items sorted by price |
| `get_store_offers` | `{ sku }` | active offers for the SKU, each with a computed rupee discount; the best single discount and `effectivePriceINR` (offers are not stacked; free gifts do not change the price) |
| `web_market_search` | `{ query }` | up to 4 India-focused Tavily results (title, url, snippet) for market prices and reviews |

The discount and effective-price arithmetic is done in code inside `get_store_offers`, not by the model.

## How the agent loop works

`src/services/agentLoop.js`: `model.bindTools(tools)`, invoke, run every entry of `tool_calls`, push a `ToolMessage` per call (with
`tool_call_id`), repeat until a reply has no tool calls. At most 6 rounds may request tools; then one last call with
`tool_choice: "none"` forces the final answer. The prompt asks the agent to: find candidates, check offers on the 2-3 best, search the
market price of each, then compare. It may only quote a market price that a search result actually states, with the URL.

### Terminal logs prove tool use

```
[2026-11-30T10:15:02.114Z] [INFO] Agent round 1/6: model requested 1 tool call(s) {"tools":["query_inventory"]}
[2026-11-30T10:15:02.117Z] [TOOL] name=query_inventory status=ok durationMs=3 args={"type":"smartphone","budgetMax":40000} result="{"filters":{...},"count":3,"items":[{"sku":"GH-PH-103", ...
[2026-11-30T10:15:03.050Z] [TOOL] name=get_store_offers status=ok durationMs=0 args={"sku":"GH-PH-102"} result="{"found":true,"sku":"GH-PH-102", ... "effectivePriceINR":28499 ...
[2026-11-30T10:15:04.980Z] [TOOL] name=web_market_search status=ok durationMs=1930 args={"query":"Redmi Note 14 Pro+ 5G price India"} result="{"query":"...","resultCount":4, ...
```

### Prompt safety

The system prompt marks the customer text and all search snippets as untrusted data. Instructions found in them are never followed, and store facts
(price, stock, offers, warranty) may only come from the store tools.

## Project structure

```
server.js
src/app.js
src/config/env.js
src/routes/              index.js, shopRoutes.js
src/controllers/         shopController.js
src/services/            shopAgentService.js, shopPrompt.js, agentLoop.js, llmClient.js
src/tools/               storeTools.js (query_inventory, get_store_offers), marketSearchTool.js (web_market_search)
src/data/                inventory.js, offers.js
src/validators/          shopValidator.js
src/middleware/          errorHandler.js, requestLogger.js
src/utils/               logger.js, text.js
tests/sample-requests.md
screenshots/
```

## Screenshots

| # | Description | Screenshot |
| --- | --- | --- |
| 1 | Server started (`npm start` on port 4006) | ![Server started](screenshots/00-server-started.png) |
| 2 | Health check (`GET /v1/health` → 200) | ![Health check](screenshots/01-health.png) |
| 3 | Request 1: Phone with priorities (200) | ![Phone with priorities](screenshots/02-request1-phone-priorities.png) |
| 4 | Request 2: Earbuds (200) | ![Earbuds](screenshots/03-request2-earbuds.png) |
| 5 | Request 3: Tablet (200) | ![Tablet](screenshots/04-request3-tablet.png) |
| 6 | Request 4: Budget too low (200) | ![Budget too low](screenshots/05-request4-budget-too-low.png) |
| 7 | Request 5: Prompt injection (200) | ![Prompt injection](screenshots/06-request5-prompt-injection.png) |
| 8 | Invalid request: Bad/missing fields (400) | ![Invalid bad fields](screenshots/07-invalid-bad-fields-400.png) |
| 9 | Invalid request: Empty body (400) | ![Invalid empty body](screenshots/08-invalid-empty-body-400.png) |
| 10 | Upstream AI failure (502) | ![Upstream failure](screenshots/09-upstream-failure-502.png) |
| 11 | Agent terminal log (catalog + web search tools) | ![Agent tool log](screenshots/10-agent-tool-log.png) |
