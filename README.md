# Internship Tracker

A MERN app that helps students track internship applications from wishlist to offer: every application, its status, stipend and deadline in one place.

![Dashboard](internship-tracker/docs/screenshots/dashboard.png)

## Problem it solves

Students apply to dozens of internships across job boards, emails and referral links, then lose track of what they applied to, what stage each one is at, and which deadlines are close. Internship Tracker keeps every application in one place, with its status and deadline.

## User workflows

1. **Add an application**: enter company, role, location, stipend, deadline and job link. The form validates before saving.
2. **Track progress**: move an application through Wishlist → Applied → Assessment → Interview → Offer / Rejected from the list. Each change is saved in its status history.
3. **Stay ahead of deadlines**: the dashboard shows counts by status and what's due in the next 7 days.
4. **Find things fast**: search by company or role, filter by status, sort by deadline or newest.
5. **Edit or delete** an application when details change.

## Features

- **Dashboard**: a count for each status (Wishlist, Applied, Assessment, Interview, Offer, Rejected) and a "Due in the next 7 days" list of upcoming deadlines.
- **Applications list**: company, role, location, stipend, applied date, deadline and status in one table, with Edit and Delete.
- **Quick status change**: update an application's status right from the list. Every change is recorded in its status history.
- **Search, filter and sort**: search by company or role, filter by status, sort by newest or by deadline, and Reset to clear.
- **Validated forms**: required company and role, and the job link must be a valid https URL. Errors show inline.

## Tech stack

| Layer    | Tech |
| -------- | ---- |
| Frontend | React (Vite), on `http://localhost:5173` |
| Backend  | Node.js, Express, express-validator, on `http://localhost:5000` |
| Database | MongoDB with Mongoose |

## Architecture

~~~
internship-tracker/
├── client/                 # React frontend: dashboard, list, form
├── server/
│   └── src/
│       ├── models/         # Application model (with statusHistory)
│       ├── controllers/    # applicationController.js
│       ├── routes/         # applications.js (routes + validation)
│       ├── middleware/     # errorHandler.js
│       └── app.js          # registers routes
└── docs/screenshots/
~~~

The client calls the REST API, the API validates each request with express-validator, and the controllers read and write MongoDB. Errors go to one shared error handler, and an unknown id returns 404.

### API

All endpoints are under `/api/applications`.

| Method | Endpoint | What it does |
| ------ | -------- | ------------ |
| GET    | `/` | List applications. Optional `?status=`, `?search=` (company or role), `?sort=deadline` or `-createdAt` |
| GET    | `/stats` | Count per status, plus applications with a deadline in the next 7 days (company, role, deadline), sorted by deadline |
| GET    | `/:id` | Get one application |
| POST   | `/` | Create an application (adds its first statusHistory entry) |
| PUT    | `/:id` | Update details (status is ignored here) |
| PATCH  | `/:id/status` | Change status and push `{ status, changedAt }` to statusHistory |
| DELETE | `/:id` | Delete an application |

`GET /api/health` checks that the server is up.

Search input is regex-escaped, so terms like `c++` or `.*` are matched as plain text. `/stats` is registered before `/:id` so it isn't read as an id.

## Setup

**You need** Node.js and a MongoDB URI (local or MongoDB Atlas).

~~~bash
# 1. Backend
cd internship-tracker/server
cp .env.example .env      # add your MongoDB URI
npm install
npm run dev               # http://localhost:5000/api/health

# 2. Frontend (new terminal)
cd internship-tracker/client
npm install
npm run dev               # http://localhost:5173
~~~

## Screenshots

| Applications | Search and filter |
| --- | --- |
| ![Applications](internship-tracker/docs/screenshots/applications.png) | ![Search and filter](internship-tracker/docs/screenshots/filter-search.png) |

**Form validation**

![Form validation](internship-tracker/docs/screenshots/form%20validation.png)

## Testing & debugging

Tested manually through the UI and the API (Postman / Thunder Client):

| Workflow | Checked |
| --- | --- |
| Create application | Saved in MongoDB, first statusHistory entry created |
| Validation | Missing company/role and a non-https job link are rejected with a clear 400 error, shown inline in the form |
| Status change (PATCH) | Status updates and a `{ status, changedAt }` entry is pushed to statusHistory |
| Update (PUT) | Details change; status cannot be changed here |
| Search / filter / sort | Results match the query; special characters like `c++` don't break search |
| Stats | Counts per status match the list; "Due in 7 days" shows only upcoming deadlines |
| Unknown or invalid id | Returns 404 / 400 through the shared error handler |
| Delete | Application removed from the list and the database |

### Bugs found and fixed

- **`/stats` route shadowed by `/:id`**: `GET /stats` was being read as an id. Moved `/stats` above `/:id`.
- **PUT could change status without history**: removed status from PUT, so status changes only go through PATCH and are always recorded.
- **Search broke on special characters**: user input was passed straight into a regex. It's now escaped, so `c++` or `.*` are matched as plain text.

### Known limitations

- No user accounts or login yet: all applications are shared in one database (single-user app).
- Stipend is shown with a `$` sign; it doesn't handle other currencies yet.
- No automated test suite yet; testing was manual.
- No email or push reminders for deadlines; the dashboard is the only reminder.

## AI development experience: how I used Code0

I used the Code0 VS Code extension as a pair programmer: I gave it focused prompts, then reviewed every change before keeping it.

| # | Task | How Code0 helped | What I verified myself | Outcome |
| --- | --- | --- | --- | --- |
| 1 | Application schema | Generated the Mongoose `Application` model | Checked every field against my spec and confirmed the error format matches `errorHandler` | Schema with statusHistory in place |
| 2 | REST API | Built routes, controllers, express-validator rules and the stats endpoint | Tested every endpoint and its error responses | Full CRUD + status + stats API |
| 3 | Code review | Reviewed the API on request and fixed issues | Confirmed PUT ignores status, search is escaped, stats returns upcoming items | Three bugs fixed |
| 4 | Validation cleanup | Removed status from PUT validation | Re-ran PUT and PATCH requests | Status changes only via PATCH |
| 5 | Route order bug | Moved `/stats` above `/:id` after I caught that its earlier fix hadn't been applied | Read the final routes file and called `GET /stats` | `/stats` works correctly |

**What I learned:** Code0 was fast at scaffolding and reviewing, but it didn't always apply a fix it said it made (task 5), so I always checked the actual diff and tested the endpoint myself.

### Code0 screenshots

**1. Building the REST API**: routes, controllers, validation and the stats endpoint.

![Code0 building the API](internship-tracker/docs/screenshots/code0-agent1.png)

**2. Code review and fixes**: PUT can no longer change status without history, search input is regex-escaped, and `/stats` also returns the upcoming applications.

![Code0 review fixes](internship-tracker/docs/screenshots/code0-agent2.png)

**3. Cleaning up validation**: status is removed from PUT validation, since status changes only go through PATCH.

![Code0 validation cleanup](internship-tracker/docs/screenshots/code0-agent3.png)

**4. Catching a missed fix**: the `/stats` route was still below `/:id`, so I asked the agent to move it and show me the final routes.

![Code0 route order fix](internship-tracker/docs/screenshots/code0-agent4.png)