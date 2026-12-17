git add README.md
git commit -m "Improve project README documentation"
git push origin main# ApplyTrack – Smart Job & Internship Application Tracker

ApplyTrack is a full-stack MERN web application that helps students and job seekers organise and track their job and internship applications in one place. It provides application management, interview scheduling, follow-up tracking, Kanban organisation and dashboard analytics.

**Developed as part of the Frigga Cloud Software Developer Intern technical assessment.**

**Repository:** [GitHub – ApplyTrack](https://github.com/AshishGupta321/ApplyTrack)

**Live Demo:** Not deployed. The application currently runs locally.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Objectives](#objectives)
3. [Features](#features)
4. [Technology Stack](#technology-stack)
5. [Application Architecture](#application-architecture)
6. [Project Structure](#project-structure)
7. [Database Design](#database-design)
8. [API Documentation](#api-documentation)
9. [Security](#security)
10. [Installation and Setup](#installation-and-setup)
11. [Testing](#testing)
12. [Screenshots](#screenshots)
13. [CodeZero Development Experience](#codezero-development-experience)
14. [Known Limitations](#known-limitations)
15. [Future Improvements](#future-improvements)

---

## Problem Statement

Job seekers often apply to multiple companies through different platforms. Application details, interview schedules, recruiter information, application statuses and follow-up dates become scattered across emails, spreadsheets and conversations.

This makes it difficult to track progress, remember deadlines and manage the overall job search process.

ApplyTrack addresses this problem by providing a centralised platform where users can securely manage their applications, monitor their progress and keep track of upcoming interviews and follow-ups.

## Objectives

- Provide a secure, multi-user application tracking platform with private, user-specific data.
- Enable application creation, updating, deletion and status management.
- Support server-side search, filtering, sorting and pagination.
- Display useful application statistics through an interactive dashboard.
- Organise interviews and follow-ups to help users stay on schedule.
- Provide a responsive interface with dark and light themes.
- Maintain reliable backend functionality through automated API testing.

## Features

### 1. Authentication and User Management

- User registration and login.
- Logout functionality.
- Persistent authentication using JWT stored in an HttpOnly cookie.
- Password hashing using bcryptjs.
- Protected frontend routes and backend API endpoints.
- Profile viewing and name updating.

### 2. Job Application Management

- Create, view, edit and delete job applications.
- Update application status.
- Store company details, job role, descriptions, URLs, location, work mode, employment type, dates, recruiter information, interview details, follow-up dates and personal notes.
- Track application priority.

**Application statuses:**
- Wishlist
- Applied
- Assessment
- Interview
- Offer
- Rejected
- Withdrawn

Each status has a consistent visual colour throughout the application.

### 3. Search, Filtering and Sorting

- Search applications by company name and job role.
- Filter by application status.
- Filter by employment type.
- Filter by work mode.
- Filter by location.
- Sort by newest, oldest, upcoming interview or follow-up.
- Server-side pagination for efficient data retrieval.

### 4. Dashboard and Analytics

The dashboard provides an overview of the user's job search activity.

It includes:
- Total applications.
- Application counts by status.
- Monthly application trends.
- Status distribution charts.
- Upcoming interviews.
- Upcoming follow-ups.
- Overdue follow-ups.
- Recent applications.

Statistics are calculated using MongoDB aggregation pipelines and are scoped to the authenticated user.

### 5. Interview Management

- View upcoming and past interviews.
- Display interview stages and notes.
- Update interview outcomes.
- Keep interview information organised.

### 6. Follow-up Management

- View upcoming follow-ups.
- Identify overdue follow-ups.
- Display visual overdue indicators.
- Mark follow-ups as completed.

### 7. Kanban Board

- Organise applications into columns based on their status.
- Move applications between statuses using the available dropdown control.
- Persist status changes in MongoDB.
- Display the latest 50 applications.

### 8. User Profile

- View account details.
- Update the user's name.

### 9. User Interface

- Responsive layout for desktop and mobile screens.
- Collapsible sidebar on smaller screens.
- Dark mode and light mode.
- Loading, empty, error and success states.
- Toast notifications for user feedback.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript |
| Styling | Tailwind CSS, CSS |
| Routing | React Router |
| API Integration | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs, HttpOnly cookies |
| Validation | express-validator |
| Security | Helmet, CORS, express-rate-limit, cookie-parser |
| Testing | Jest, Supertest, MongoDB Memory Server |
| API Testing | Postman, curl |
| Development Tools | VS Code, Git, GitHub, Frigga CodeZero extension |

---

## Application Architecture

ApplyTrack follows a client-server architecture.

```text
                  Browser
             React 19 + Vite
                Port 5173
                    |
                    |
             Axios API Requests
             withCredentials: true
                    |
                    v
               Express API
                Port 5001
                    |
                    v
             Middleware Layer
                    |
          +---------+---------+
          |                   |
       Helmet                CORS
          |                   |
          +---------+---------+
                    |
             Cookie Parser
                    |
                    v
              API Routes
                    |
          +---------+---------+
          |                   |
      Validation       Authentication
          |                   |
          +---------+---------+
                    |
                    v
               Controllers
                    |
                    v
                Mongoose
                    |
                    v
              MongoDB Atlas
             Users and Applications
```

Every application query is scoped to the authenticated user.

The backend obtains the user's ID from `req.user._id`, which is populated after JWT verification. It does not trust a `userId` supplied by the frontend.

This ensures that users can access only their own application records.

---

## Project Structure

```text
ApplyTrack/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── applicationController.js
│   │   └── dashboardController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── validateMiddleware.js
│   │   └── errorMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   └── Application.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── applicationRoutes.js
│   │   └── dashboardRoutes.js
│   │
│   ├── utils/
│   │   ├── token.js
│   │   ├── validators.js
│   │   ├── applicationValidators.js
│   │   ├── constants.js
│   │   └── asyncHandler.js
│   │
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── applications.test.js
│   │   └── dashboard.test.js
│   │
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppLayout.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── StatusBadge.jsx
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Auth.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Applications.jsx
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ApplicationDetails.jsx
│   │   │   ├── Kanban.jsx
│   │   │   ├── Interviews.jsx
│   │   │   ├── FollowUps.jsx
│   │   │   └── Profile.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env.example
│   └── package.json
│
├── screenshots/
├── CODE0_USAGE.md
├── CODEZERO_SESSIONS.txt
├── TESTING.md
├── .gitignore
└── README.md
```

---

## Database Design

ApplyTrack uses MongoDB Atlas with Mongoose models.

### Users Collection

| Field | Description |
|---|---|
| name | User's name |
| email | Unique, lowercase email address |
| password | Bcrypt-hashed password, excluded from normal queries |
| createdAt | Account creation timestamp |
| updatedAt | Last update timestamp |

### Applications Collection

| Field | Description |
|---|---|
| userId | Reference to the owning user |
| companyName | Company name |
| jobRole | Job or internship role |
| jobDescription | Job description |
| companyWebsite | Company website |
| applicationUrl | Application link |
| location | Job location |
| workMode | Remote, Hybrid or On-site |
| employmentType | Internship, Full-time, Part-time or Contract |
| applicationDate | Date of application |
| status | Current application status |
| priority | Low, Medium or High |
| recruiterName | Recruiter name |
| recruiterEmail | Recruiter email |
| interviewDate | Interview date |
| interviewStage | Interview stage |
| interviewNotes | Interview notes |
| interviewOutcome | Pending, Passed or Failed |
| followUpDate | Follow-up date |
| personalNotes | Additional notes |
| createdAt | Record creation timestamp |
| updatedAt | Last update timestamp |

### Database Indexes

The application model uses indexes to support common queries:

- `{ userId, status }`
- `{ userId, applicationDate: -1 }`
- `{ userId, interviewDate }`
- `{ userId, followUpDate }`

These indexes help improve the performance of user-specific application queries and filtering.

---

## API Documentation

All API endpoints return JSON responses.

Successful responses use the `success` property. Error responses follow this general structure:

```json
{
  "success": false,
  "message": "Error message"
}
```

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new account |
| POST | `/api/auth/login` | Log in and set the authentication cookie |
| POST | `/api/auth/logout` | Log out and clear the cookie |
| GET | `/api/auth/me` | Retrieve the currently authenticated user |
| PUT | `/api/auth/profile` | Update the user's name |

Registration accepts name, email, password and confirmPassword.

### Application Endpoints

All application endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/applications` | Retrieve applications with search, filtering, sorting and pagination |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications/:id` | Retrieve one application |
| PUT | `/api/applications/:id` | Update an application |
| PATCH | `/api/applications/:id/status` | Change application status |
| DELETE | `/api/applications/:id` | Delete an application |

Supported query parameters for listing applications include:

- `search`
- `status`
- `employmentType`
- `workMode`
- `location`
- `sort`
- `page`
- `limit`

Supported sorting options include newest, oldest, upcoming interview and follow-up.

### Dashboard Endpoint

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats` | Retrieve dashboard statistics for the authenticated user |

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Validation error or malformed ID |
| 401 | Authentication required or invalid credentials |
| 404 | Resource not found or not owned by the user |
| 409 | Duplicate email |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

---

## Security

Security and user data isolation are important parts of ApplyTrack.

Implemented measures include:

- **Password Hashing:** Passwords are hashed using bcryptjs with 12 salt rounds before storage.
- **JWT Authentication:** Signed JWTs are used to authenticate users.
- **HttpOnly Cookies:** Authentication tokens are stored in HttpOnly cookies rather than localStorage.
- **Cookie Configuration:** SameSite is set to Lax, and Secure is enabled in production.
- **Protected Routes:** Authentication middleware protects private backend endpoints.
- **Ownership Verification:** Application queries are scoped to the authenticated user's ID.
- **Input Validation:** Express Validator and Mongoose validation check incoming data.
- **Field Whitelisting:** Only permitted application fields are accepted for updates.
- **NoSQL Injection Protection:** String-type checks and input sanitisation help prevent malicious query input.
- **Helmet:** Adds HTTP security headers.
- **CORS:** Restricts cross-origin requests to the configured frontend origin.
- **Rate Limiting:** Login and registration endpoints have rate limits.
- **Centralised Error Handling:** Error responses avoid exposing internal stack traces in production.
- **Environment Variables:** Sensitive configuration is stored in environment files excluded from Git.

---

## Installation and Setup

Follow these steps to run ApplyTrack locally.

### Prerequisites

- Node.js 18 or later.
- npm.
- A MongoDB Atlas account and cluster.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/AshishGupta321/ApplyTrack.git

cd ApplyTrack
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

Open `backend/.env` and configure the following variables:

| Variable | Description |
|---|---|
| MONGO_URI | MongoDB Atlas connection string, including the database name |
| JWT_SECRET | Long, random secret used to sign JWTs |
| PORT | Backend port, 5001 |
| CLIENT_URL | Frontend origin, `http://localhost:5173` |
| NODE_ENV | Set to `development` |

Example MongoDB URI format:

```text
mongodb+srv://<username>:<password>@<cluster-url>/applytrack?retryWrites=true&w=majority
```

Generate a random JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Make sure your MongoDB Atlas database user and network access settings are configured.

Start the backend:

```bash
npm run dev
```

Expected output:

```text
MongoDB Connected: ...
ApplyTrack server running on port 5001
```

The backend health endpoint is:

```text
http://localhost:5001/
```

### 3. Frontend Setup

Open a second terminal and navigate to the frontend directory:

```bash
cd ApplyTrack/frontend
```

Install dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env
```

Configure the API URL if required:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend:

```bash
npm run dev
```

Open the application in your browser:

**http://localhost:5173**

The frontend and backend should now be running.

---

## Testing

ApplyTrack includes automated backend API tests using Jest, Supertest and MongoDB Memory Server.

### Testing Tools

| Tool | Purpose |
|---|---|
| Jest | Automated test runner |
| Supertest | Tests Express API endpoints |
| MongoDB Memory Server | Provides an isolated temporary MongoDB database for tests |

### Test Suites

The backend contains three automated test suites:

```text
backend/tests/
├── auth.test.js
├── applications.test.js
└── dashboard.test.js
```

Coverage includes authentication, application management, access control and dashboard statistics.

### Run Backend Tests

Navigate to the backend directory:

```bash
cd backend
```

Run:

```bash
npm test
```

### Actual Test Results

```text
PASS tests/auth.test.js
PASS tests/applications.test.js
PASS tests/dashboard.test.js

Test Suites: 3 passed, 3 total
Tests:       21 passed, 21 total
Snapshots:   0 total
```

**Result: All 21 automated backend tests passed successfully.**

### Frontend Quality Checks

Navigate to the frontend directory:

```bash
cd frontend
```

Run ESLint:

```bash
npm run lint
```

Create the production build:

```bash
npm run build
```

**Verified results:**
- ESLint completed without errors.
- Vite production build completed successfully.

Additional manual API testing using curl and browser testing are documented in `TESTING.md`.

---

## Screenshots

The following screenshots demonstrate the application's interface and major features.

### 1. Authentication

**Login Page**

![ApplyTrack Login](screenshots/01-login.png)

**Registration Page**

![ApplyTrack Registration](screenshots/02-register.png)

### 2. Dashboard

![ApplyTrack Dashboard](screenshots/03-dashboard.png)

### 3. Application Management

**Applications List**

![Applications List](screenshots/04-applications.png)

**Add Application**

![Add Application](screenshots/05_1-add-application.png)

**Additional Application Form View**

![Add Application Form](screenshots/05_2-add-application.png)

**Application Details**

![Application Details](screenshots/06-application-details.png)

### 4. Kanban Board

![Kanban Board](screenshots/07-kanban.png)

### 5. Interview Management

![Interviews](screenshots/08-interviews.png)

### 6. Follow-up Management

![Follow-ups](screenshots/09-follow-ups.png)

### 7. User Profile

![User Profile](screenshots/10-profile.png)

### 8. Responsive Design

**Mobile Dashboard**

![Mobile Dashboard](screenshots/11-mobile-dashboard.png)

**Mobile Navigation**

![Mobile Menu](screenshots/12-mobile-menu.png)

### 9. Dark Mode

![Dark Mode](screenshots/13-dark-mode.png)

### 10. Automated Testing

![Backend Test Results](screenshots/14-tests.png)

---

## CodeZero Development Experience

The Frigga CodeZero (Code0) VS Code extension was used during development to understand the existing codebase, trace application workflows and review backend security.

The development sessions included:

1. **Understanding Application Request Flow:** Traced how frontend filters connect to Express routes, authentication middleware, controllers and MongoDB queries.
2. **Authentication and JWT Security:** Explored registration, login, password hashing, JWT generation, cookie authentication and protected routes.
3. **Application CRUD Flow:** Analysed application creation, retrieval, updating, deletion, searching and filtering.
4. **Dashboard Statistics:** Examined MongoDB aggregation pipelines and how dashboard statistics are retrieved and displayed.
5. **API Testing and Security Review:** Reviewed input validation, error handling, authentication security, ownership verification and testing coverage.

The initial security review identified the need for automated backend testing. Automated tests were subsequently implemented using Jest, Supertest and MongoDB Memory Server.

The CodeZero prompts, development session notes and outcomes are documented in:

- `CODE0_USAGE.md`
- `CODEZERO_SESSIONS.txt`

These documents describe the analysis performed and distinguish the tool's findings from the changes implemented and verified during development.

---

## Known Limitations

- The application is not deployed and currently runs locally.
- Email and push notifications for interviews and follow-ups are not implemented.
- The Kanban board uses a dropdown to change application status rather than drag-and-drop.
- The Kanban board loads the latest 50 applications.
- Password reset and email verification are not implemented.
- Authentication sessions use a seven-day JWT expiry; refresh tokens are not implemented.
- Cookie authentication relies on SameSite=Lax, without a separate CSRF token.
- Some networks may block MongoDB SRV DNS lookups. The backend includes a DNS configuration workaround.

---

## Future Improvements

Potential improvements include:

- Drag-and-drop Kanban functionality.
- CSV export for application records.
- Calendar view for interviews and follow-ups.
- Browser notifications and reminders.
- Application activity history.
- Resume and document attachments.
- Password reset and email verification.
- JWT refresh token implementation.
- Dedicated CSRF protection.
- Deployment using platforms such as Render or Vercel with MongoDB Atlas.

---

## Author

**Ashish Gupta**

**Project:** ApplyTrack – Smart Job & Internship Application Tracker

**GitHub:** [AshishGupta321](https://github.com/AshishGupta321)

**Repository:** [ApplyTrack](https://github.com/AshishGupta321/ApplyTrack)

---

*Developed as part of the Frigga Cloud Software Developer Intern technical assessment.*
