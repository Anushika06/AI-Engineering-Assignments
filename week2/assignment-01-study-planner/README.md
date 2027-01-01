# Assignment 01 - Personalized AI Study Plan Generator

StudyPilot (the class starter) extended so a student can preview a day-wise plan, edit it, and save it only when satisfied.

## Run

Requires Node 20+ and MongoDB (local or Atlas).

```bash
cd server
cp .env.example .env    # set MONGO_URI and GEMINI_API_KEY
npm install
npm run seed            # React goal: Hooks, Routing, Redux, due in 4 days, 1.5 h/day
npm run dev             # http://localhost:5001

cd client
npm install
npm run dev             # http://localhost:5173
```

## API

### `POST /api/plans/preview`

```json
{ "goalId": "<goal id>" }
```

`200`:

```json
{
  "goalId": "...",
  "days": 5,
  "availableHours": 7.5,
  "goalVersion": "<goal updatedAt>",
  "previewId": "<uuid>",
  "generatedPlan": "Day 1: ..."
}
```

Nothing is written to the database.

### `POST /api/plans/confirm`

```json
{ "goalId": "...", "goalVersion": "...", "generatedPlan": "<approved text>", "previewId": "..." }
```

`201` returns the saved StudyPlan with `source: "ai"`. The text is a student-approved draft, so it may differ from what the model wrote.
`previewId` is optional and stops the same preview from being saved twice (bonus).

| Status | When |
| --- | --- |
| 400 | Malformed input, blank or over 50,000 characters, deadline passed or plan longer than 30 days |
| 404 | Goal not found |
| 409 | Goal edited after the preview, or preview already saved |
| 502 | Model failed or returned nothing |
| 500 | Database error |

The other goal, plan and chat routes are unchanged from the starter, except that `/api/plans/generate` is replaced by these two.

## Model vs application

| Done by JavaScript and MongoDB | Done by the model |
| --- | --- |
| Reading hours, deadline and topics from the saved goal | Splitting topics across the days |
| Inclusive UTC day count and the total time budget | Writing objectives, practice and revision blocks |
| Rejecting past or too distant deadlines before any model call | |
| Deciding when a plan is saved, and rejecting stale previews | |

The prompt asks the model to stay inside the daily limit, but a prompt cannot guarantee it. The day count and date limits are enforced in code; the minutes inside the text are only checked by the student before confirming.

## Tests

`npm test` in `server` covers the date rules and the endpoints with the model stubbed. It needs MongoDB on `127.0.0.1:27017` (or set `TEST_MONGO_URI`) and clears the data in that test database.

## Screenshots

### Preview (5 days, 7.5 hours)
![Preview](screenshots/01-preview.png)

### Confirmed and saved
![Confirmed](screenshots/02-confirmed.png)

### Goal edited after preview (409)
![Stale preview](screenshots/03-stale-preview-409.png)

### Past deadline (400)
![Past deadline](screenshots/04-past-deadline-400.png)

### More than 30 days (400)
![Over 30 days](screenshots/05-over-30-days-400.png)

### Provider failure (502, invalid API key)
![Provider failure](screenshots/06-provider-failure-502.png)

### Request checks
![API checks](screenshots/07-api-checks.png)

### Database before and after
![Database](screenshots/08-database.png)

### Automated tests
![Tests](screenshots/09-tests.png)
