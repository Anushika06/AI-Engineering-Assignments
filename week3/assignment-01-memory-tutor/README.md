# Assignment 01 - Memory-Enabled Coding Tutor

## Run

```bash
cp .env.example .env    # set GEMINI_API_KEY
npm install
npm run dev             # http://localhost:5004
```

`MEMORY_MODE=stateless` sends only the system prompt and current question. `MEMORY_MODE=array` adds one shared history array.
