# Habit Tracker · Assignment 2

Bayan Dauletkyzy · 253527 · Variant 8 · WEB Technologies 2

Plan weekly habits and calculate bedtimes for four, five or six sleep cycles.

## Run with Node.js 24

```sh
npm ci
npm test
npm start
```

Open http://localhost:3000 or set PORT. Use npm run dev for watch mode.
The six A1 tests and eight A2 tests use node:test. Supertest is a development dependency. Tests write only to a temporary copy of the JSON file.

## Pages

| Method | Path | Result |
|---|---|---|
| GET | / | Home and links |
| GET | /about | Student and variant |
| GET | /habits | Search, filters, sorting and pagination |
| GET | /habits/new | New habit form |
| POST | /habits | Create and redirect to details (303) |
| GET | /habits/:id | Habit details |
| GET | /habits/:id/edit | Edit form |
| POST | /habits/:id | Update and redirect to details (303) |
| POST | /habits/:id/delete | Confirm in browser, delete and redirect to list (303) |
| GET | /calculator | Sleep form and results, invalid inputs return 400 |

## Read-only API

| Method | Path | Result |
|---|---|---|
| GET | /api/habits | Array of all matches |
| GET | /api/habits/:id | One habit or 404 |
| GET | /api/calculate?wakeUpTime=07:00&fallAsleepMinutes=15 | Input, sleep options and calculation time, or 400 |

Try /habits?q=read&category=Study&frequency=daily&sort=startDate&order=desc&page=1&limit=5.
Both list routes support case-insensitive q, category (Study, Fitness, Personal, Health), frequency (daily, weekly), sort (name, startDate, targetPerWeek) and order (asc, desc). Invalid filters or sorting return 400. Only HTML uses page and limit.

## Business rule and architecture

Habit names are unique after trimming and ignoring case, including archived records. Editing a record keeps its own name available. A duplicate returns 409 with a message by the name field. The service checks this inside the serialized write operation. The repository stores records in data/habits.json for one server process.

Express parses the body and serves static files before the logger. Routers select a controller. The loader finds each requested ID or reports 404. For writes, the validator checks the shared schema before the controller calls the service. EJS escapes user text. The final error middleware handles both HTML and JSON.

To demonstrate server validation, open /habits/new, fill the form, enter X as the name and run document.querySelector('form').submit() in the browser console to skip native checks. The validator passes a 400 error to the error handler. The page keeps the entered values and the repository receives no write.

## Browser checks

### Filtered list
![Daily habits sorted by start date](screenshots/filtered.png)

### Form with multiple errors
![Validation messages](screenshots/errors.png)

### Details
![Saved habit](screenshots/details.png)

### Missing page
![404](screenshots/missing.png)

### Escaped name
The test created a habit named `<script>alert(1)</script>` in a temporary dataset. Chromium showed the literal name and opened no dialog.
![Escaped text](screenshots/escaped.png)
