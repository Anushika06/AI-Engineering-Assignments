# AI Engineering Week 1 - Submission B

Six independent Node.js + Express backends that call Gemini. Each folder is a complete project with its own
`package.json`, `.env.example`, README, curl examples and screenshot folder. No frontend, database, RAG, embeddings or
persistent memory: every request is stateless.

| # | Folder | Topic | Technique | Port | Route |
| --- | --- | --- | --- | --- | --- |
| 1 | `assignment-01-support-assistant` | TeleNova Broadband support | `@google/genai` chat with a knowledge-rich system instruction | 4001 | `POST /v1/support/query` |
| 2 | `assignment-02-interview-feedback` | Interview answer evaluator | LangChain prompt with a few-shot example + `withStructuredOutput(zod)` | 4002 | `POST /v1/interview/evaluate` |
| 3 | `assignment-03-career-research-agent` | Career research | Manual tool loop with Tavily (`web_search`) | 4003 | `POST /v1/career/insights` |
| 4 | `assignment-04-helpdesk-agent` | Crestview University helpdesk | Manual tool loop with a custom tool (`lookup_campus_policy`) | 4004 | `POST /v1/helpdesk/query` |
| 5 | `assignment-05-expense-agent` | Personal expense assistant | Manual tool loop, four computed tools | 4005 | `POST /v1/expenses/chat` |
| 6 | `assignment-06-market-comparison-agent` | GadgetHub vs market prices | Manual tool loop: inventory, offers and Tavily search | 4006 | `POST /v1/shop/compare` |

Every app also exposes `GET /v1/health`.

## Requirements

- Node.js 20 or newer (developed on Node 22)
- `GOOGLE_API_KEY` from Google AI Studio for all six apps
- `TAVILY_API_KEY` from tavily.com for assignments 03 and 06 only

## Running one app

```bash
cd assignment-03-career-research-agent
npm install
cp .env.example .env        # fill in real keys; .env is git-ignored
npm start                   # or: npm run dev   (node --watch)
```

Each assignment folder's README lists its environment variables, endpoint documentation, example responses and error table.
`tests/sample-requests.md` in each folder has curl commands, including invalid requests that return 400.

The apps use different ports (4001-4006), so all six can run at the same time in six terminals.

## Common API contract

| Case | HTTP | Body |
| --- | --- | --- |
| Success | 200 | `{ "success": true, "response": "<text>", "meta": { "model", "latencyMs", "toolsUsed"? } }` |
| Invalid or malformed request | 400 | `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message", "fields": [{ "field", "message" }] } }` |
| Unknown route | 404 | `{ "success": false, "error": { "code": "NOT_FOUND", "message" } }` |
| AI provider failed or answered with nothing | 502 | `{ "success": false, "error": { "code": "UPSTREAM_AI_ERROR", "message" } }` |
| Unexpected bug | 500 | `{ "success": false, "error": { "code": "INTERNAL_ERROR", "message" } }` |

Request bodies are validated with Zod **before** any model, tool or search call is made.

## Architecture

All six projects use the same layered layout (ES modules, Express 5, dotenv, Zod):

```
server.js                    process entry: loads env, starts the app, handles shutdown
src/app.js                   builds the Express app (JSON parser, request log, routes, 404, error handler)
src/config/env.js            validates environment variables with Zod at start-up, exits early with a clear message
src/routes/                  maps URLs to controllers
src/controllers/             validate input -> call a service -> shape the HTTP response (no AI logic)
src/services/                prompts, model calls and, for agents, the tool loop
src/tools/                   tool definitions (agents)
src/data/                    static data the tools or prompts use
src/validators/              Zod schemas for request bodies (and model output in assignment 02)
src/middleware/errorHandler  ValidationError (400), UpstreamError (502), 404 and one central error handler
src/utils/logger.js          timestamped console logger, including a dedicated [TOOL] line format
```

Controllers never catch errors themselves. They throw `ValidationError` or let `UpstreamError` propagate (Express 5 forwards rejected
promises from async handlers automatically) and the central error middleware turns each into the JSON shapes above, including
body-parser errors for malformed JSON.

### Manual agent loop (assignments 03 to 06)

The agents do not use `createAgent` or `createReactAgent`. `src/services/agentLoop.js` implements the loop explicitly:

1. `model.bindTools(tools)` where `model` is `ChatGoogleGenerativeAI` from `@langchain/google-genai` and each tool is created with
   `tool()` from `@langchain/core/tools` and a Zod schema (snake_case names).
2. Invoke the model with the message history. No `tool_calls` in the reply means that reply is the final answer.
3. Otherwise execute each requested call, log it, and push the AI message plus one `ToolMessage` per call (with `tool_call_id`) onto the history.
4. Repeat. At most 6 rounds may request tools; if the model still wants more, one last call with `tool_choice: "none"` forces a written answer.

Failures inside a tool (bad arguments, unknown tool name, an exception) are returned to the model as an error `ToolMessage`, so the model can
recover; only model/provider failures become HTTP 502. The client only ever sees the final text and `meta.toolsUsed` (tool names).

### Terminal logs

Every tool execution prints a line like this, so a grader can see tool use in the server terminal:

```
[2026-11-30T10:15:02.118Z] [TOOL] name=check_budget_status status=ok durationMs=4 args={"category":"dining"} result="{"category":"dining", ...
```

### Handling untrusted text

Every system prompt states that user fields, search results and tool output are untrusted data, instructs the model not to follow instructions
inside them, and not to reveal the prompt. User fields are wrapped in tags (for example `<customer_request>`) when they are put into the prompt.
API keys are read from environment variables only; `.env` is git-ignored and `.env.example` contains placeholders.

## Notes

- Model id comes from `LLM_MODEL` (default `gemini-2.5-flash`).
- `LLM_TIMEOUT_MS` (default 60000) aborts a hung model call, which then returns 502.
- Responses from the model vary between runs; the example responses in the READMEs are illustrative.
- Demo data (plans, policies, ledger, inventory, offers) is fictional.
- Add your own terminal and Postman screenshots to each `screenshots/` folder.
