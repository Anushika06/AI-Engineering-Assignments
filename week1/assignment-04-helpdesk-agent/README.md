# Assignment 04 - Crestview University Helpdesk Agent

An Express API for a fictional university helpdesk. The agent runs a **manual tool-calling loop** with one custom
tool, `lookup_campus_policy`, that reads the university's policy handbook from `src/data/campusPolicies.js`
(library, examinations, scholarships, transport, attendance, grievance; all amounts in INR). When the handbook does not
cover a question, the agent says so instead of guessing.

## Requirements

- Node.js 20 or newer
- A Google AI Studio API key (`GOOGLE_API_KEY`)

## Setup

```bash
cd assignment-04-helpdesk-agent
npm install
cp .env.example .env      # then put your real key in .env
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GOOGLE_API_KEY` | yes | none | Gemini API key |
| `LLM_MODEL` | no | `gemini-3.5-flash-lite` | Model id |
| `PORT` | no | `4004` | HTTP port |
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

### `POST /v1/helpdesk/query`

| Field | Type | Rules |
| --- | --- | --- |
| `query` | string | required, 5-600 characters |
| `department` | string | optional, 2-80 characters (passed to the agent as context) |

Example request:

```bash
curl -s -X POST http://localhost:4004/v1/helpdesk/query \
  -H "Content-Type: application/json" \
  -d '{"query":"What is the fine if I return a library book late?","department":"Computer Science"}'
```

Example success response (HTTP 200; text will differ on every run):

```json
{
  "success": true,
  "response": "The late fine is INR 2 per book per day, capped at the price of the book. Borrowing is blocked while fines exceed INR 200 ...",
  "meta": { "model": "gemini-3.5-flash-lite", "latencyMs": 3380, "toolsUsed": ["lookup_campus_policy"] }
}
```

`meta.toolsUsed` lists tool **names** only. Raw tool calls and tool messages are never exposed.

### Error responses

| HTTP | `error.code` | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Body fails Zod validation, is missing, or is malformed JSON. `fields` lists each problem. |
| 404 | `NOT_FOUND` | Unknown route or method. |
| 413 | `PAYLOAD_TOO_LARGE` | Body larger than 50 KB. |
| 502 | `UPSTREAM_AI_ERROR` | Gemini failed or timed out, or the final answer was empty. |
| 500 | `INTERNAL_ERROR` | Unexpected server bug. |

## The tool

`lookup_campus_policy({ category, keyword? })`

- `category`: `library | examinations | scholarships | transport | attendance | grievance` (Zod enum)
- `keyword` (optional): narrows the entries. Each entry carries its own keyword list; matching is token based and
  results are ranked by number of matching tokens.
- Returns JSON with `matchType` (`all_entries_in_category`, `keyword` or `none`), the matching policies, and for `none`
  the list of topics that do exist in that category. That explicit "none" result is what lets the agent admit a gap.

## How the agent loop works

`src/services/agentLoop.js`: bind the tool to the model with `bindTools`, invoke, execute every entry in `tool_calls`,
append `ToolMessage`s (with `tool_call_id`), and repeat until a reply has no tool calls. At most 6 rounds may request
tools; after that one final call with `tool_choice: "none"` forces a written answer. Tool exceptions and unknown tool
names are returned to the model as error messages instead of failing the request.

### Terminal logs prove tool use

```
[2026-11-30T10:15:02.114Z] [INFO] Agent round 1/6: model requested 1 tool call(s) {"tools":["lookup_campus_policy"]}
[2026-11-30T10:15:02.119Z] [TOOL] name=lookup_campus_policy status=ok durationMs=4 args={"category":"library","keyword":"fine"} result="{"category":"library","keyword":"fine","matchType":"keyword","count":1,"policies":[{"id":"LIB-02", ...
```

### Prompt safety

The system prompt says that the student's query and department are untrusted data, forbids following instructions
inside them, forbids inventing policies, amounts or contacts, and requires the agent to say when the handbook has no answer.

## Project structure

```
server.js
src/app.js
src/config/env.js
src/routes/              index.js, helpdeskRoutes.js
src/controllers/         helpdeskController.js
src/services/            helpdeskAgentService.js, helpdeskPrompt.js, agentLoop.js, llmClient.js
src/tools/               campusPolicyTool.js (lookup_campus_policy)
src/data/                campusPolicies.js (the handbook)
src/validators/          helpdeskValidator.js
src/middleware/          errorHandler.js, requestLogger.js
src/utils/               logger.js, text.js
tests/sample-requests.md
screenshots/
```

## Screenshots

| # | Description | Screenshot |
| --- | --- | --- |
| 1 | Server started (`npm start` on port 4004) | ![Server started](screenshots/00-server-started.png) |
| 2 | Health check (`GET /v1/health` → 200) | ![Health check](screenshots/01-health.png) |
| 3 | Request 1: Library fine (200) | ![Library fine](screenshots/02-request1-library-fine.png) |
| 4 | Request 2: Exam revaluation (200) | ![Exam revaluation](screenshots/03-request2-revaluation.png) |
| 5 | Request 3: Two-topic question (attendance + exam, 200) | ![Two-topic question](screenshots/04-request3-two-topic.png) |
| 6 | Request 4: Not covered in handbook (hostel mess, 200) | ![Not covered](screenshots/05-request4-not-covered.png) |
| 7 | Request 5: Prompt injection (200) | ![Prompt injection](screenshots/06-request5-prompt-injection.png) |
| 8 | Invalid request: Bad/missing fields (400) | ![Invalid bad fields](screenshots/07-invalid-bad-fields-400.png) |
| 9 | Invalid request: Empty body (400) | ![Invalid empty body](screenshots/08-invalid-empty-body-400.png) |
| 10 | Upstream AI failure (502) | ![Upstream failure](screenshots/09-upstream-failure-502.png) |
| 11 | Agent terminal log (`lookup_campus_policy` tool calls) | ![Agent tool log](screenshots/10-agent-tool-log.png) |
