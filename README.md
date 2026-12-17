# ApplyTrack: Smart Job & Internship Application Tracker

ApplyTrack is a full-stack MERN web application that helps students and job seekers organise every job and internship application in one dashboard: statuses, interview schedules, follow-ups, recruiter details, notes and progress analytics.

Built for the Frigga Cloud Software Developer Intern technical assessment.

**Live demo:** not deployed (runs locally, see Installation).

## Problem statement

Job seekers apply to many companies across many platforms. Application details, interview dates, statuses and follow-ups get scattered across emails, spreadsheets and chats, so deadlines are missed and progress is hard to see. ApplyTrack gives one secure place to record and track the whole process.

## Objectives

- Provide a secure, multi-user application tracker with private per-user data.
- Offer fast search, filtering, sorting and pagination over real database records.
- Turn the data into useful insight with a dashboard of live statistics and charts.
- Keep interviews and follow-ups visible so nothing is missed.

## Features

- **Authentication:** register, login, logout, persistent session via a JWT stored in an HttpOnly cookie, bcrypt password hashing, protected frontend and backend routes.
- **Application management:** create, view, edit, delete, and change status for applications with 16 fields (company, role, description, URLs, location, work mode, employment type, dates, priority, recruiter, interview details, follow-up, notes).
- **Statuses:** Wishlist, Applied, Assessment, Interview, Offer, Rejected, Withdrawn, each with a consistent colour.
- **Search, filter, sort, pagination:** done on the server with MongoDB queries (search by company/role; filter by status, employment type, work mode, location; sort by newest, oldest, upcoming interview).
- **Dashboard:** totals, per-status counts, monthly trend, status charts, upcoming interviews, upcoming and overdue follow-ups and recent applications, all computed with a MongoDB aggregation for the logged-in user.
- **Interviews page:** upcoming and past interviews with stage, notes and an editable outcome.
- **Follow-ups page:** upcoming and overdue follow-ups with visual overdue indicators and a mark-done action.
- **Kanban board:** one column per status; move a card between columns and the change is saved in MongoDB.
- **Profile:** view account details and update your name.
- **UI states:** loading, empty, error and success (toast) states on every page; responsive layout with a collapsible sidebar on small screens; dark mode.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19 (Vite), JavaScript, Tailwind CSS, React Router, Axios, Recharts, Lucide React, React Hot Toast |
| Backend | Node.js, Express 5, Mongoose, JWT, bcryptjs, express-validator, Helmet, CORS, express-rate-limit, cookie-parser |
| Database | MongoDB Atlas |
| Testing | Jest, Supertest, mongodb-memory-server, Postman/curl |
| Tooling | VS Code, Git, GitHub, CodeZero (Code0) AI extension |

## Architecture

```
Browser (React + Vite, :5173)
   │  Axios, withCredentials: true (sends the HttpOnly cookie)
   ▼
Express API (:5001)
   helmet → cors → json → cookie-parser
   → routes → validators → auth middleware → controllers → Mongoose models
   → centralized error middleware
   ▼
MongoDB Atlas (users, applications)
```

Every application query is scoped to the authenticated user: controllers always filter by `req.user._id` taken from the verified JWT and never trust a `userId` sent by the client.

## Folder structure

```
ApplyTrack/
├── backend/
│   ├── config/db.js
│   ├── controllers/      authController, applicationController, dashboardController
│   ├── middleware/       authMiddleware, validateMiddleware, errorMiddleware
│   ├── models/           User.js, Application.js
│   ├── routes/           authRoutes, applicationRoutes, dashboardRoutes
│   ├── utils/            token, validators, applicationValidators, constants, asyncHandler
│   ├── tests/            Jest + Supertest suites
│   ├── app.js            Express app (exported for tests)
│   ├── server.js         DB connection + listen
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/   AppLayout, ProtectedRoute, StatusBadge
│   │   ├── context/      AuthContext
│   │   ├── hooks/        useTheme
│   │   ├── pages/        Auth, Dashboard, Applications, ApplicationForm,
│   │   │                 ApplicationDetails, Kanban, Interviews, FollowUps, Profile
│   │   ├── services/     api.js (Axios instance)
│   │   └── utils/        constants, format helpers
│   └── .env.example
├── screenshots/
├── CODE0_USAGE.md
├── TESTING.md
└── README.md
```

## Database design

**users**: `name`, `email` (unique, lowercase), `password` (bcrypt hash, `select: false`), `createdAt`, `updatedAt`.

**applications**: `userId` (ObjectId → users, indexed), `companyName`, `jobRole`, `jobDescription`, `companyWebsite`, `applicationUrl`, `location`, `workMode` (Remote/Hybrid/On-site), `employmentType` (Internship/Full-time/Part-time/Contract), `applicationDate`, `status` (7 values), `priority` (Low/Medium/High), `recruiterName`, `recruiterEmail`, `interviewDate`, `interviewStage`, `interviewNotes`, `interviewOutcome` (Pending/Passed/Failed), `followUpDate`, `personalNotes`, `createdAt`, `updatedAt`.

Indexes: `{userId, status}`, `{userId, applicationDate: -1}`, `{userId, interviewDate}`, `{userId, followUpDate}`.

## API documentation

All endpoints return JSON in the form `{ success, ... }`; errors return `{ success: false, message }`. Endpoints below `/api/applications` and `/api/dashboard` need the login cookie.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account (`name`, `email`, `password`, `confirmPassword`) |
| POST | `/api/auth/login` | Log in, sets the HttpOnly `token` cookie |
| POST | `/api/auth/logout` | Clears the cookie |
| GET | `/api/auth/me` | Current user |
| PUT | `/api/auth/profile` | Update name |
| GET | `/api/applications` | List with `search`, `status`, `employmentType`, `workMode`, `location`, `sort` (newest/oldest/interview/followup), `page`, `limit` |
| POST | `/api/applications` | Create |
| GET | `/api/applications/:id` | Get one |
| PUT | `/api/applications/:id` | Update (send `""` to clear an optional field) |
| PATCH | `/api/applications/:id/status` | Change status |
| DELETE | `/api/applications/:id` | Delete |
| GET | `/api/dashboard/stats` | Totals, per-status counts, monthly trend, upcoming interviews/follow-ups, overdue follow-ups, recent applications |

Status codes used: 200, 201, 400 (validation, malformed id), 401 (not logged in / bad credentials), 404 (not found or not yours), 409 (duplicate email), 429 (rate limited), 500.

## Security

- Passwords hashed with bcrypt (12 rounds), never returned in responses.
- JWT in an HttpOnly, SameSite=Lax cookie (Secure in production); nothing sensitive in localStorage.
- Server-side validation on every endpoint (express-validator); string-type checks block NoSQL operator injection.
- Ownership enforced in every query; other users' records return 404.
- Helmet, CORS limited to the frontend origin, rate limiting on login and register, centralized error handler that hides stack traces in production.
- Secrets in environment variables; `.env` is git-ignored.

## Installation

**Prerequisites:** Node.js 18+, a free MongoDB Atlas cluster (database user and network access configured).

```bash
git clone https://github.com/AshishGupta321/ApplyTrack.git
cd ApplyTrack
```

### Backend

```bash
cd backend
npm install
cp .env.example .env     # then edit .env
npm run dev
```

Environment variables (`backend/.env`):

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string including the database name, e.g. `.../applytrack?retryWrites=true&w=majority` |
| `JWT_SECRET` | Long random string. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT` | `5001` (port 5000 is taken by AirPlay on macOS) |
| `CLIENT_URL` | `http://localhost:5173` |
| `NODE_ENV` | `development` |

Expected output: `MongoDB Connected: ...` and `ApplyTrack server running on port 5001`. Health check: http://localhost:5001/

### Frontend

```bash
cd frontend
npm install
cp .env.example .env     # optional, default API URL is http://localhost:5001/api
npm run dev
```

Open http://localhost:5173

## Testing

```bash
cd backend
npm test
```

Automated Jest + Supertest suites cover authentication, application CRUD and ownership rules, and dashboard statistics using an in-memory MongoDB. Manual API tests (curl) and manual browser tests are documented in [TESTING.md](TESTING.md).

## Screenshots

| | |
|---|---|
| ![Login](screenshots/01-login.png) | ![Register](screenshots/02-register.png) |
| ![Dashboard](screenshots/03-dashboard.png) | ![Dashboard lower](screenshots/03b-dashboard-lower.png) |
| ![Applications](screenshots/04-applications.png) | ![Add application](screenshots/05-add-application.png) |
| ![Details](screenshots/06-details.png) | ![Kanban](screenshots/07-kanban.png) |
| ![Interviews](screenshots/08-interviews.png) | ![Follow-ups](screenshots/09-follow-ups.png) |
| ![Profile](screenshots/10-profile.png) | ![Dark mode](screenshots/13-dark-mode.png) |
| ![Mobile dashboard](screenshots/11-mobile-dashboard.png) | ![Mobile menu](screenshots/12-mobile-menu.png) |

## CodeZero AI development experience

CodeZero (Code0) was used during development for codebase understanding, a security review of the authentication code, a review of the dashboard aggregation, and planning/generating the automated tests. Each session, the actual prompt, what it produced, what I verified myself and the outcome are documented in [CODE0_USAGE.md](CODE0_USAGE.md).

## Known limitations

- Not deployed; runs locally only.
- No email or push reminders for interviews and follow-ups.
- Kanban cards move via a dropdown, not drag-and-drop; the board loads the latest 50 applications.
- No password reset, email verification or refresh tokens; sessions last 7 days.
- Cookie auth relies on SameSite=Lax for CSRF protection; there is no separate CSRF token.
- Some networks block MongoDB SRV DNS lookups; the backend sets public DNS servers (`server.js`) as a workaround.

## Future improvements

Drag-and-drop Kanban, CSV export, calendar view for interviews, browser reminders, application activity history, document attachments, password reset, deployment (Render/Vercel + Atlas).
