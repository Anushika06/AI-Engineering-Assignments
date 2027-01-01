# Assignment 02 - Interview Answer Evaluator

An Express API that scores a candidate's interview answer and returns structured feedback. It uses LangChain:
a `ChatPromptTemplate` with one few-shot example, piped into a Gemini model wrapped with
`model.withStructuredOutput(zodSchema)`. The typed result is also formatted into a readable `response` string.

## Requirements

- Node.js 20 or newer
- A Google AI Studio API key (`GOOGLE_API_KEY`)

## Setup

```bash
cd assignment-02-interview-feedback
npm install
cp .env.example .env      # then put your real key in .env
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `GOOGLE_API_KEY` | yes | none | Gemini API key |
| `LLM_MODEL` | no | `gemini-3.5-flash-lite` | Model id |
| `PORT` | no | `4002` | HTTP port |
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

### `POST /v1/interview/evaluate`

| Field | Type | Rules |
| --- | --- | --- |
| `jobTitle` | string | required, 2-120 characters |
| `interviewQuestion` | string | required, 10-500 characters |
| `candidateAnswer` | string | required, 30-4000 characters |
| `skillsToAssess` | string[] | optional, up to 8 non-empty strings (each up to 60 characters) |

Example request:

```bash
curl -s -X POST http://localhost:4002/v1/interview/evaluate \
  -H "Content-Type: application/json" \
  -d '{"jobTitle":"Backend Engineer","interviewQuestion":"Describe a time you fixed a production performance problem.","candidateAnswer":"Our checkout API timed out during a sale. I profiled it, found an N+1 query, added an index and p95 latency fell from 4.2s to 600ms.","skillsToAssess":["debugging"]}'
```

Example success response (HTTP 200; values will differ on every run):

```json
{
  "success": true,
  "response": "Overall score: 7/10\n\nStrengths:\n- Gives a concrete metric ...\n\nWeaknesses:\n- ...\n\nSuggestions:\n- ...\n\nModel answer:\nDuring a flash sale our checkout API began timing out ...",
  "evaluation": {
    "overallScore": 7,
    "strengths": ["Gives a concrete metric (p95 from 4.2s to 600ms)."],
    "weaknesses": ["No mention of the team context or how the fix was verified."],
    "suggestions": ["Add the situation and what you did to prevent a repeat."],
    "modelAnswer": "During a flash sale our checkout API began timing out ..."
  },
  "meta": { "model": "gemini-3.5-flash-lite", "latencyMs": 3120 }
}
```

`evaluation` fields: `overallScore` (whole number 1-10), `strengths[]`, `weaknesses[]`, `suggestions[]`
(1-5 items each) and `modelAnswer` (a strong example answer).

### Error responses

| HTTP | `error.code` | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Body fails Zod validation, is missing, or is malformed JSON. `fields` lists each problem. |
| 404 | `NOT_FOUND` | Unknown route or method. |
| 413 | `PAYLOAD_TOO_LARGE` | Body larger than 50 KB. |
| 502 | `UPSTREAM_AI_ERROR` | Gemini failed or timed out, or its output could not be parsed into the schema. |
| 500 | `INTERNAL_ERROR` | Unexpected server bug. |

## How it works

1. `interviewController` validates the body with `interviewValidator` (Zod) before anything else.
2. `evaluationPrompt.js` builds the prompt as `system -> example human -> example ai -> real human`. The system
   message holds the scoring guide and rules; the example pair is the few-shot demonstration (a vague answer scored 4/10).
   Example text and user text are passed as template **variables**, so braces in them are never treated as placeholders.
3. `evaluationService` pipes the prompt into `model.withStructuredOutput(evaluationSchema)`. The schema
   (`src/validators/evaluationSchema.js`) is a Zod object with descriptions, so Gemini returns typed JSON.
4. The result is re-checked with the same schema, the score is rounded, and `formatEvaluation` renders the text
   shown in `response`. The raw object is returned as `evaluation`.
5. Any provider or parsing failure becomes an `UpstreamError` (HTTP 502).

### Prompt safety

The question, the candidate answer and the skills are placed inside XML-style tags and the system prompt says they are
untrusted data. An answer that tries to dictate its own score is judged as an answer, not obeyed.

## Project structure

```
server.js
src/app.js
src/config/env.js
src/routes/                 index.js, interviewRoutes.js
src/controllers/            interviewController.js
src/services/               evaluationService.js, evaluationPrompt.js, llmClient.js
src/validators/             interviewValidator.js (request), evaluationSchema.js (model output)
src/middleware/             errorHandler.js, requestLogger.js
src/utils/                  logger.js, text.js
tests/sample-requests.md
screenshots/
```

## Screenshots

| # | Description | Screenshot |
| --- | --- | --- |
| 1 | Server started (`npm start` on port 4002) | ![Server started](screenshots/00-server-started.png) |
| 2 | Health check (`GET /v1/health` → 200) | ![Health check](screenshots/01-health.png) |
| 3 | Request 1: Strong answer (high score, 200) | ![Strong answer](screenshots/02-request1-strong-answer.png) |
| 4 | Request 2: Vague answer (low score, 200) | ![Vague answer](screenshots/03-request2-vague-answer.png) |
| 5 | Request 3: No `skillsToAssess` field (200) | ![No skills field](screenshots/04-request3-no-skills.png) |
| 6 | Request 4: Prompt injection in answer (200) | ![Prompt injection](screenshots/05-request4-prompt-injection.png) |
| 7 | Request 5: Additional request (200) | ![Additional request](screenshots/06-request5-additional.png) |
| 8 | Invalid request: Bad/missing fields (400) | ![Invalid bad fields](screenshots/07-invalid-bad-fields-400.png) |
| 9 | Invalid request: Empty body (400) | ![Invalid empty body](screenshots/08-invalid-empty-body-400.png) |
| 10 | Upstream AI failure (502) | ![Upstream failure](screenshots/09-upstream-failure-502.png) |
