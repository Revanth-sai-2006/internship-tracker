# Internship Tracker

A MERN app that helps students track internship applications from wishlist to offer: every application, its status, stipend and deadline in one place.

![Dashboard](internship-tracker/docs/screenshots/dashboard.png)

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

## Built with CodeZero (Code0)

I planned and built this project with CodeZero, its AI coding agent. Each part (backend API, client UI) was a Code0 plan, worked on its own `code0/...` branch, reviewed, then merged into `main`. I wrote specific prompts, then reviewed and corrected what the agent produced.

**1. Building the REST API**: routes, controllers, validation and the stats endpoint.

![Code0 building the API](internship-tracker/docs/screenshots/code0-agent1.png)

**2. Code review and fixes**: PUT can no longer change status without history, search input is regex-escaped, and `/stats` also returns the upcoming applications.

![Code0 review fixes](internship-tracker/docs/screenshots/code0-agent2.png)

**3. Cleaning up validation**: status is removed from PUT validation, since status changes only go through PATCH.

![Code0 validation cleanup](internship-tracker/docs/screenshots/code0-agent3.png)

**4. Catching a missed fix**: the `/stats` route was still below `/:id`, so I asked the agent to move it and show me the final routes.

![Code0 route order fix](internship-tracker/docs/screenshots/code0-agent4.png)