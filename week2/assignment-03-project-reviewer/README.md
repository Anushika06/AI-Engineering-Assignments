# Assignment 03 - AI Project Submission Review Dashboard

An instructor saves a rubric, adds a student submission (summary and code excerpt), asks for an AI draft, then edits and approves the feedback before release.

## Run

Requires Node 20+ and MongoDB (local or Atlas).

```bash
cd server
cp .env.example .env    # set MONGO_URI and GEMINI_API_KEY
npm install
npm run seed            # mock rubric
npm run dev             # http://localhost:5003

cd client
npm install
npm run dev             # http://localhost:5175
```

## API

| Route | Body | Success |
| --- | --- | --- |
| `POST /api/rubrics` | `{ "title", "assignmentInstructions", "criteria": [{ "name", "description" }] }` | 201 |
| `GET /api/rubrics` | | 200 |
| `POST /api/submissions` | `{ "rubricId", "projectName", "summary", "codeExcerpt"? }` | 201 |
| `GET /api/submissions` | | 200 |
| `POST /api/submissions/:id/reviews` | | 201 new draft |
| `GET /api/submissions/:id/reviews` | | 200 drafts and approved reviews |
| `PATCH /api/reviews/:id/approve` | `{ "finalFeedback" }` | 200 approved review |

Errors: `400` invalid input, `404` missing record, `409` already approved, `502` model failure (no review created), `500` database error.

## Lifecycle

- Review: `draft` to `approved`, only through the approve route. `draftFeedback` is never overwritten; the instructor's text goes in `finalFeedback`.
- Submission: `pending` to `reviewed` when a review is approved.
- A submission can have several drafts, so a new one can be compared without touching an approved review (bonus).

The approval update matches on `status: "draft"`, so two simultaneous approvals cannot both succeed. Updating the submission status is a second write and is not in a transaction.

## Model vs application

The rubric and instructions go in the system prompt. The submission is sent separately as JSON and treated as evidence. The model only suggests text. It cannot run code, open a repository, change a status or release feedback: those are application actions that need the instructor's click. The instructor should still read each draft, since a prompt cannot guarantee that nothing is overstated.

## Tests

`npm test` in `server` runs the endpoints with the model stubbed. It needs MongoDB on `127.0.0.1:27017` (or set `TEST_MONGO_URI`) and clears the data in that test database.

## Screenshots

### Rubric
![Rubric](screenshots/01-rubric.png)

### Submission
![Submission](screenshots/02-submission.png)

### AI draft
![Draft](screenshots/03-draft.png)

### Edited and approved
![Approved](screenshots/04-approved.png)

### After page refresh
![After refresh](screenshots/05-after-refresh.png)

### Summary only, no code
![Summary only](screenshots/06-summary-only.png)

### Code comment that asks the model to ignore the rubric
![Injection attempt](screenshots/07-injection-attempt.png)

### Error cases
![API checks](screenshots/08-api-checks.png)

### Database and tests
![Database and tests](screenshots/09-database-and-tests.png)
