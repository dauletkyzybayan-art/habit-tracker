# Assignment 1 — Sleep Calculator

Variant 8 — Habit Tracker. This assignment implements a sleep calculator for
4, 5, and 6 sleep cycles. Each cycle lasts 90 minutes. The default time to
fall asleep is 15 minutes.

## Run locally

Use Node.js 24 LTS.

```bash
npm install
npm test
npm start
```

Open http://localhost:3000. The optional `PORT` environment variable changes
the server port. The default is `3000`.

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/` | Shows the calculator form |
| GET | `/style.css` | Serves the stylesheet |
| POST | `/calculate` | Validates the form and returns an HTML result |
| GET | `/api/calculate` | Accepts `wakeUpTime` and optional `fallAsleepMinutes`, then returns JSON |
| GET | `/history` | Shows up to 10 recent calculations as HTML |
| GET | `/api/history` | Returns recent calculations as JSON. `limit` accepts 1–100 and defaults to 20 |
| DELETE | `/api/history` | Clears the history and returns 204 |
| GET | `/about` | Shows the student details and project variant |

## Decisions

The calculation is in a separate function so it can be tested without starting
the server. The form and the API use the same validation and calculation code.
I use 15 minutes as the default time to fall asleep and allow whole numbers from
0 to 120. A write queue saves calculations one at a time so simultaneous
requests do not overwrite each other's entries.

## Screenshots

### Calculator form

![Calculator form](screenshots/form.webp)

### Calculation result

![Calculation result](screenshots/result.png)

### Successful API request in Postman

![API response with status 200](screenshots/postman-200.png)

### Invalid form submission

![Form response with status 400](screenshots/postman-400.png)