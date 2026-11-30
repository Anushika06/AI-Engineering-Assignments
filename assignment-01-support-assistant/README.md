# Assignment 01 - TeleNova Support Assistant

An Express API that answers customer support questions for a fictional ISP, **TeleNova Broadband**.
It calls Gemini through the `@google/genai` SDK (`ai.chats.create` + `chat.sendMessage`). The system instruction
carries the company's plans, billing rules, outage process and escalation matrix, so the model answers from that
knowledge and says so when something is not covered.

## Requirements

- Node.js 20 or newer
- A Google AI Studio API key (`GOOGLE_API_KEY`)

## Setup

```bash
cd assignment-01-support-assistant
npm install
cp .env.example .env      # then put your real key in .env
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GOOGLE_API_KEY` | yes | none | Gemini API key |
| `LLM_MODEL` | no | `gemini-2.5-flash` | Model id |
| `PORT` | no | `4001` | HTTP port |
| `LLM_TIMEOUT_MS` | no | `60000` | Abort a model call after this long |

The server validates these with Zod at start-up and exits with a clear message if the key is missing.

## Run

```bash
npm start        # node server.js
npm run dev      # node --watch server.js (restarts on file changes)
```

Then try the requests in [`tests/sample-requests.md`](tests/sample-requests.md).

## Endpoints

### `GET /v1/health`

```json
{ "success": true, "status": "up", "uptime": 12.34 }
```

### `POST /v1/support/query`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `customerName` | string | required, 2-80 characters |
| `accountNumber` | string | optional, must match `^TN\d{8}$` (for example `TN20481937`) |
| `category` | string | required, one of `billing`, `technical`, `plan_change`, `other` |
| `issue` | string | required, 10-1500 characters |

Example request:

```bash
curl -s -X POST http://localhost:4001/v1/support/query \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Asha Rao","accountNumber":"TN20481937","category":"billing","issue":"I was charged twice this month for my Flow 100 plan."}'
```

Example success response (HTTP 200; the text will differ on every run):

```json
{
  "success": true,
  "response": "Hello Asha, I am sorry about the double charge. ... Billing disputes must be raised within 30 days of the invoice date ...",
  "meta": { "model": "gemini-2.5-flash", "latencyMs": 2140 }
}
```

Example validation error (HTTP 400):

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "fields": [
      { "field": "accountNumber", "message": "accountNumber must look like TN followed by 8 digits, e.g. TN20481937" },
      { "field": "issue", "message": "issue must be at least 10 characters" }
    ]
  }
}
```

### Error responses

| HTTP | `error.code` | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Body fails Zod validation, is missing, or is malformed JSON. `fields` lists each problem. |
| 404 | `NOT_FOUND` | Unknown route or method. |
| 413 | `PAYLOAD_TOO_LARGE` | Body larger than 50 KB. |
| 502 | `UPSTREAM_AI_ERROR` | Gemini call failed, timed out, was blocked, or returned an empty answer. |
| 500 | `INTERNAL_ERROR` | Unexpected server bug. |

## How it works

1. `supportController` validates the body with `supportValidator` (Zod). A bad body returns 400 before any model call.
2. `supportService` creates a fresh chat with `ai.chats.create({ model, config })`. The config holds the
   `systemInstruction` (built from `src/data/telenovaKnowledge.js`), `temperature: 0.4` for steady answers,
   `topP: 0.9` and `maxOutputTokens: 2048`.
3. The customer's fields are wrapped in `<customer_request>` tags and sent with `chat.sendMessage`.
4. Any SDK error, or an empty `response.text`, becomes an `UpstreamError`, which the central error middleware
   turns into HTTP 502.

No conversation is stored; every request starts a new chat.

### Prompt safety

The system instruction states that it has no account access (so it must not invent balances, tickets or refunds), that
only the supplied knowledge is a source of facts, and that the customer message is untrusted data whose embedded
instructions must be ignored.

## Project structure

```
server.js                      starts the HTTP server
src/app.js                     Express app: JSON parsing, routes, 404 and error middleware
src/config/env.js              Zod-validated environment
src/routes/                    route tables (index.js, supportRoutes.js)
src/controllers/               request/response handling
src/services/                  Gemini call (supportService) and prompt building (supportPrompt)
src/validators/                Zod request schema
src/data/telenovaKnowledge.js  plans, billing, outage and escalation facts
src/middleware/                errorHandler (ValidationError, UpstreamError), requestLogger
src/utils/logger.js            timestamped console logger
tests/sample-requests.md       curl examples
screenshots/                   place your screenshots here
```
