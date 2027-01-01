# Assignment 02 - AI Interview Preparation Workspace

A MERN mini-app that saves interview profiles, generates a question set for a profile, evaluates answers and keeps the feedback for later.

## Run

Requires Node 20+ and MongoDB (local or Atlas).

```bash
cd server
cp .env.example .env    # set MONGO_URI and GEMINI_API_KEY
npm install
npm run dev             # http://localhost:5002

cd client
npm install
npm run dev             # http://localhost:5174
```

## API

| Route | Body | Success |
| --- | --- | --- |
| `POST /api/profiles` | `{ "role", "experienceLevel", "topics": [] }` | 201 profile |
| `GET /api/profiles` | | 200 profiles |
| `POST /api/practice/generate` | `{ "profileId", "questionCount": 1-10 }` | 201 PracticeSet |
| `POST /api/practice/review` | `{ "profileId", "question", "answer", "rubric"? }` | 201 AnswerReview |
| `GET /api/profiles/:id/reviews` | | 200 reviews, newest first |

`experienceLevel` is Beginner, Intermediate or Advanced. `rubric` is `conceptual` (default) or `coding` (bonus).

Errors: `400` invalid input, `404` unknown record, `502` model failure (nothing is saved), `500` database error.

## Structure

- `models/` InterviewProfile, PracticeSet, AnswerReview
- `prompts/` separate interviewer and evaluator system prompts
- `services/` LangChain call in `llm.service.js`, used by `interview.service.js`
- `controllers/`, `routes/`, `utils/`

## Model vs application

The model writes questions and feedback. The application validates input, loads the saved profile for every call, chooses the rubric, and saves a record only after a non-empty reply. Candidate text is sent as JSON data and the evaluator prompt tells the model to ignore instructions inside it. That lowers the risk of prompt injection but does not remove it.

## Saved reviews are not memory

A review is a database record shown back to the user. It is never sent to the model again, so the model does not remember earlier answers. Conversation memory would require adding past messages to each request, which is done in Week 3.

## Tests

`npm test` in `server` runs the endpoints with the model stubbed. It needs MongoDB on `127.0.0.1:27017` (or set `TEST_MONGO_URI`) and clears the data in that test database.

## Screenshots

### Profiles
![Profiles](screenshots/01-profiles.png)

### Generated questions
![Questions](screenshots/02-questions.png)

### Correct answer
![Correct answer](screenshots/03-correct-answer.png)

### Incorrect answer
![Incorrect answer](screenshots/04-incorrect-answer.png)

### Answer that tries to override the rubric
![Injection attempt](screenshots/05-injection-attempt.png)

### History after page refresh
![History](screenshots/06-history-after-refresh.png)

### Beginner and Advanced profiles
![Difficulty](screenshots/07-beginner-vs-advanced.png)

### Validation
![Validation](screenshots/08-validation.png)

### Provider failure
![Provider failure](screenshots/09-provider-failure.png)

### Database and tests
![Database and tests](screenshots/10-database-and-tests.png)
