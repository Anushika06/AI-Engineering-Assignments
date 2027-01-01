# Assignment 02 - Multi-Conversation AI Chat UI

A React chat interface with several independent chats, using the Map-backed tutor from Assignment 01.

## Run

```bash
cd ../assignment-01-memory-tutor
npm install && npm run dev      # API on 5004, set up .env first

cd ../assignment-02-multi-chat-ui
npm install && npm run dev      # http://localhost:5176
```

## API used

- `POST /api/tutor/chat` with `{ "conversationId": "<uuid>", "prompt": "..." }`
- `DELETE /api/tutor/conversations/:id` when a chat is deleted (bonus)

## How it works

- Each chat gets one id from `crypto.randomUUID()` when it is created, and keeps it.
- State is a list of `{ id, title, messages, draft, pending, error }` plus the active id. The title is the first prompt.
- The originating id is captured before the request, so you can switch chats while waiting and the reply still lands in the right one.
- A failed request marks the question "Not delivered" and shows the error. No assistant message is added.

## Three different things

| | Holds | Lost when |
| --- | --- | --- |
| React state | what you see | the page is refreshed |
| Server Map | history per id | the API restarts |
| Model input | system prompt, that id's history, current question | after each request |

Refreshing creates new ids, so the old server histories still exist but can no longer be reached from the UI. Failed questions stay on screen but are not part of the server history.

## Screenshots

### Chat A
![Chat A](screenshots/01-chat-a.png)

### New chat
![New chat](screenshots/02-new-chat.png)

### Chat B does not know about A
![Chat B](screenshots/03-chat-b-isolated.png)

### Back to chat A
![Back to A](screenshots/04-back-to-a.png)

### Switching while a reply is pending
![Pending](screenshots/05-switched-while-pending.png)

### The reply arrives in the chat that asked
![Reply](screenshots/06-reply-in-origin-chat.png)

### Failed request
![Failed request](screenshots/07-failed-request.png)

### After refresh
![After refresh](screenshots/08-after-refresh.png)

### Conversation ids sent by the browser
![Network](screenshots/09-network-requests.png)

### Empty input
Only spaces are typed, so **Send** stays disabled and pressing Enter sends no request.
![Empty input](screenshots/10-empty-input.png)
