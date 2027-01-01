# Assignment 03 - Persistent AI Conversation History

The tutor from Assignment 01 with its in-memory Map replaced by MongoDB, plus a history API and a React client that reopens chats after a refresh (bonus).

## Run

Requires Node 20+ and MongoDB (local or Atlas).

```bash
cd server
cp .env.example .env    # set MONGO_URI and GEMINI_API_KEY
npm install
npm run dev             # http://localhost:5005

cd client
npm install
npm run dev             # http://localhost:5177
```

## API

| Route | Response |
| --- | --- |
| `POST /api/tutor/chat` with `{ "conversationId", "prompt" }` | 200 `{ "conversationId", "response" }` |
| `DELETE /api/tutor/conversations/:id` | 204 |
| `GET /api/conversations` | `[{ "id", "title", "updatedAt" }]`, latest first |
| `GET /api/conversations/:id/messages` | `{ "conversationId", "messages": [{ "role", "content" }] }` |

Errors: `400` invalid input, `404` unknown conversation, `502` model failure (nothing written), `500` database failure.

## Data

- `Conversation`: `_id` is the conversation id string, `title` is the first prompt cut to 100 characters and set only on insert.
- `Message`: `conversationId`, `role`, `content`, timestamps. Index on `{ conversationId, createdAt, _id }`.

## From database to model

1. `Message.find({ conversationId })`, sorted by `createdAt` then `_id`.
2. Only `role` and `content` are selected, returned as plain objects with `lean()`.
3. The request is `[system prompt, ...stored messages, current question]`.

Storing messages does not give the model memory. It remembers only because they are sent again.

## Limits

- The conversation upsert and the two message inserts are not one transaction. A failure in between can leave a conversation with no messages, and the request returns 500.
- Ids do not establish ownership and there is no authentication: anyone with access can list and read every chat. Use synthetic data on your own machine.
- Two simultaneous turns on one id can interleave.
- History is never trimmed, so requests keep getting larger.

## Tests

`npm test` in `server` runs with the model stubbed. It needs MongoDB on `127.0.0.1:27017` (or set `TEST_MONGO_URI`) and clears the data in that test database. It replaces the Map tests from Assignment 01, which stay with that folder.

## Screenshots

### Two turns and document counts
![Two turns](screenshots/01-two-turns.png)

### After a backend restart
![Restart](screenshots/02-after-restart.png)

### History API
![History API](screenshots/03-history-api.png)

### Database records
![Database](screenshots/04-database.png)

### Chats restored in the browser
![Restored](screenshots/05-chats-restored.png)

### Reopened after refresh
![Reopened](screenshots/06-reopened-after-refresh.png)

### Provider failure
![Provider failure](screenshots/07-provider-failure.png)

### Database unavailable
![Database down](screenshots/08-database-down.png)

### Tests
![Tests](screenshots/09-tests.png)

## Postman evidence

### First turn
![First turn](screenshots/postman/01-first-turn.png)

### Same id after a backend restart
![Same id after a backend restart](screenshots/postman/02-after-restart.png)

### Conversation list
![Conversation list](screenshots/postman/03-list.png)

### Stored messages in order
![Stored messages in order](screenshots/postman/04-messages.png)

### Unknown conversation (404)
![Unknown conversation (404)](screenshots/postman/05-unknown.png)

### Invalid conversation id (400)
![Invalid conversation id (400)](screenshots/postman/06-invalid-input.png)

### Provider failure with an invalid API key (502)
![Provider failure with an invalid API key (502)](screenshots/postman/07-provider-failure.png)
