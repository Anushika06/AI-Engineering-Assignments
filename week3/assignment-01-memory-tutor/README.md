# Assignment 01 - Memory-Enabled Coding Tutor

An LLM does not remember earlier requests. This tutor shows that, then adds memory in application code by sending past messages with each new question.

## Run

Requires Node 20+.

```bash
cp .env.example .env    # set GEMINI_API_KEY
npm install
npm run dev             # http://localhost:5004
npm test
```

| Variable | Purpose |
| --- | --- |
| `MEMORY_MODE` | `map` (default), `array` or `stateless` |
| `TRACE` | `true` prints the messages sent to the model. Use only with test data. |

## API

| Route | Body | Response |
| --- | --- | --- |
| `POST /api/tutor/chat` | `{ "conversationId", "prompt" }` | 200 `{ "conversationId", "response" }` |
| `DELETE /api/tutor/conversations/:id` | | 204 |

`conversationId` is 1-100 letters, digits, hyphens or underscores. `400` for invalid input, `502` when the model fails or returns nothing. A turn is stored only after a successful reply.

## The three stages

| Stage | Model receives | Result |
| --- | --- | --- |
| Stateless | system + current question | follow-ups fail |
| Single array | system + every earlier message + question | follow-ups work, but chats leak into each other |
| Map by id | system + that chat's messages + question | follow-ups work and chats stay separate |

The first two are kept in [`services/history.service.js`](services/history.service.js) for comparison. The final store is [`services/memory.service.js`](services/memory.service.js).

## Limits

- The Map lives in RAM, so a restart loses everything.
- A conversation id only partitions history. Anyone who knows an id can use or clear it; there is no authentication.
- History grows without bound, which raises cost and eventually exceeds the context window. The single array has the same problem for all users at once.
- Two simultaneous requests with the same id both read the old history, so their turns can interleave.

## Screenshots

### Stateless
![Stateless](screenshots/01-stateless.png)

### Shared array leaking between chats
![Shared array](screenshots/02-shared-array-leak.png)

### Map keeps chats separate
![Map](screenshots/03-map-isolation.png)

### Clearing one chat
![Clear](screenshots/04-clear.png)

### After a restart
![Restart](screenshots/05-restart.png)

### Invalid input
![Invalid input](screenshots/06-invalid-input.png)

### Provider failure
![Provider failure](screenshots/07-provider-failure.png)

### Tests
![Tests](screenshots/08-tests.png)

## Postman evidence

### Chat A states a preference
![Chat A states a preference](screenshots/postman/01-remember.png)

### Chat A recalls it
![Chat A recalls it](screenshots/postman/02-recall.png)

### Chat B does not know it
![Chat B does not know it](screenshots/postman/03-isolation.png)

### Clear chat A (204)
![Clear chat A (204)](screenshots/postman/04-clear.png)

### Chat A after clearing
![Chat A after clearing](screenshots/postman/05-after-clear.png)

### Empty prompt (400)
![Empty prompt (400)](screenshots/postman/06-invalid-input.png)

### Provider failure with an invalid API key (502)
![Provider failure with an invalid API key (502)](screenshots/postman/07-provider-failure.png)
