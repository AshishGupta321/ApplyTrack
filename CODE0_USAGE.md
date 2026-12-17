APPLYTRACK - CODEZERO DEVELOPMENT SESSION LOG

Project: ApplyTrack
Technology Stack: MERN (MongoDB, Express.js, React.js, Node.js)
Purpose: Internship project development and documentation.

--------------------------------------------------
SESSION 1: UNDERSTANDING APPLICATION REQUEST FLOW
--------------------------------------------------

Activity:
Used CodeZero to understand the complete request flow
when a user views job applications using a status filter.

Prompt given to CodeZero:
"Explain request flow through files."

Files explored:
- frontend/src/pages/Applications.jsx
- frontend/src/services/api.js
- backend/server.js
- backend/middleware/authMiddleware.js
- backend/routes/applicationRoutes.js
- backend/controllers/applicationController.js
- backend/models/Application.js
- backend/utils/applicationValidators.js
- backend/utils/constants.js

What I learned:

1. The frontend maintains filter state and sends a GET
   request to the applications API.

2. The API client sends authentication cookies using
   credentials.

3. Express middleware parses cookies and handles
   incoming requests.

4. The protect middleware verifies the JWT and identifies
   the authenticated user.

5. Application routes apply authentication and validation
   before calling the controller.

6. The application controller builds a MongoDB query using
   the authenticated user's ID and selected filters.

7. The Application model stores application records with
   a userId reference and indexes.

8. MongoDB returns only records matching the authenticated
   user's ID and the selected filters.

9. The controller sends the filtered results and pagination
   information back to the frontend.

Key takeaway:

Application data must always be scoped to the authenticated
user. The backend must use req.user._id rather than trusting
a userId supplied by the frontend.

Outcome:
Understood how frontend filtering, authentication,
authorization, validation, MongoDB queries, and API
responses work together in ApplyTrack.

Verification:
Review the referenced files in the actual repository and
confirm the described flow before treating this session
as fully verified.


--------------------------------------------------
SESSION 2: AUTHENTICATION AND JWT SECURITY
--------------------------------------------------

Activity:
Used CodeZero to trace and understand the complete
authentication flow in ApplyTrack.

Prompt:
"Explain the complete authentication flow in my
ApplyTrack MERN project by examining the actual code files."

Files explored:
- backend/controllers/authController.js
- backend/models/User.js
- backend/utils/token.js
- backend/middleware/authMiddleware.js
- backend/routes/authRoutes.js
- backend/server.js
- backend/utils/validators.js

Key concepts learned:

1. Registration:
   Receives user details, validates input, checks duplicate
   emails and creates a new user.

2. Password hashing:
   Uses bcryptjs with a salt-round value of 12 through
   the Mongoose pre-save hook.

3. Login:
   Fetches the password hash and compares it using
   bcrypt.compare().

4. JWT:
   Generates a signed token containing the user's ID
   with a seven-day expiry.

5. Cookie authentication:
   Stores the JWT in an HttpOnly cookie with
   SameSite and Secure settings.

6. Authentication middleware:
   Verifies the JWT, retrieves the user from MongoDB
   and attaches the user to req.user.

7. Protected routes:
   Uses the protect middleware to prevent unauthorized
   access to protected endpoints.

8. Logout:
   Clears the authentication cookie.

Security concepts explored:
- Password hashing
- JWT-based authentication
- HttpOnly cookies
- Input validation
- Authentication rate limiting
- Generic login error messages
- Protected API routes

Outcome:
Understood how ApplyTrack authenticates users and
protects user accounts and API endpoints.

Verification:
Reviewed the actual source files. Authentication
endpoints should also be tested to verify their behaviour.

## SESSION 3 – Job Application CRUD Flow Analysis

**Objective:** Understand how ApplyTrack creates, retrieves, updates, deletes, searches and filters job applications.

**Tool Used:** Frigga CodeZero VS Code Extension

**Prompt Given:** Asked CodeZero to examine the actual backend files and trace the complete Job Application CRUD flow without modifying project files.

**Files Examined:**
- `backend/controllers/applicationController.js`
- `backend/models/Application.js`
- `backend/routes/applicationRoutes.js`
- `backend/middleware/authMiddleware.js`
- `backend/utils/applicationValidators.js`
- `backend/server.js`
- Frontend API service and related application components.

**Key Learnings:**

1. **Create:** Applications are created through `POST /api/applications`. The authenticated user's ID is assigned using `req.user._id`.
2. **Read:** `GET /api/applications` retrieves applications belonging to the authenticated user.
3. **Update:** `PUT /api/applications/:id` updates an application after checking its ID and ownership.
4. **Delete:** `DELETE /api/applications/:id` permanently deletes an application belonging to the authenticated user.
5. **Search and Filtering:** Supports filtering by status, employment type, work mode and location, along with text search, sorting and pagination.
6. **Validation:** Express Validator checks request parameters and input fields. Mongoose schema validation provides additional validation.
7. **Authentication and Data Isolation:** The `protect` middleware verifies the JWT cookie. Database queries use `userId: req.user._id` to prevent users from accessing other users' applications.
8. **Frontend Integration:** Axios sends requests to the backend with `withCredentials: true`, allowing the authentication cookie to be included.

**Technical Concepts Learned:**
- REST API methods: GET, POST, PUT, PATCH and DELETE.
- Mongoose methods: `create()`, `find()`, `findOneAndUpdate()`, `findOneAndDelete()` and `countDocuments()`.
- Express middleware and route protection.
- Request validation and HTTP status codes.
- MongoDB user-based data isolation.
- Axios API integration and JSON responses.

**Modification Status:** CodeZero analysed the code and attempted to create a separate analysis document, but the write was declined. No project files were modified during this session.

**Outcome:** Understood the complete job application management flow and how authentication, validation and database ownership checks work together.

## SESSION 4 – Dashboard Statistics and MongoDB Aggregation Analysis

**Objective:** Understand how ApplyTrack calculates dashboard statistics and displays them in the React frontend.

**Tool Used:** Frigga CodeZero VS Code Extension

**Prompt Given:** Asked CodeZero to examine the actual dashboard backend and frontend files and explain the complete dashboard statistics flow without modifying any files.

**Files Examined:**
- `backend/controllers/dashboardController.js`
- `backend/routes/dashboardRoutes.js`
- `backend/models/Application.js`
- `backend/middleware/authMiddleware.js`
- `backend/server.js`
- `frontend/src/pages/Dashboard.jsx`
- `frontend/src/services/api.js`

**Key Learnings:**

1. **Route Protection:** The dashboard endpoint `GET /api/dashboard/stats` uses the `protect` middleware to authenticate users.
2. **User Identification:** The logged-in user's ID is obtained through `req.user._id`.
3. **MongoDB Aggregation:** The dashboard uses `Application.aggregate()` with `$match` and `$facet` to calculate multiple statistics in a single aggregation pipeline.
4. **Total Applications:** `$count` calculates the total number of applications belonging to the user.
5. **Status Distribution:** `$group` groups applications by status and counts each group.
6. **Monthly Statistics:** `$year`, `$month` and `$group` calculate monthly application counts for the current and previous five months. Missing months are filled with zero.
7. **Upcoming Interviews:** Applications with future interview dates are sorted and limited to five records.
8. **Follow-up Tracking:** The backend identifies upcoming and overdue follow-ups for active applications.
9. **Recent Applications:** The latest five applications are retrieved using sorting and limiting.
10. **Frontend Integration:** Axios requests dashboard statistics and React stores the response using `setStats(res.data.stats)`.

**Technical Concepts Learned:**
- MongoDB aggregation pipeline.
- `$match`, `$facet`, `$count` and `$group`.
- Date-based aggregation using `$year` and `$month`.
- Sorting, limiting and projection.
- REST API integration with React.
- Protected routes and user-specific data.
- Dashboard charts and reusable UI components.

**Modification Status:** CodeZero examined the existing code. No project files were modified.

**Outcome:** Understood how backend aggregation generates dashboard statistics and how the React frontend displays cards, charts, interviews, follow-ups and recent applications.

## SESSION 5 – API Testing, Error Handling and Security Review

**Objective:** Review the ApplyTrack backend for API validation, error handling, authentication security, data protection and testing coverage.

**Tool Used:** Frigga CodeZero VS Code Extension

**Prompt Given:** Asked CodeZero to inspect the actual backend files, middleware, routes, controllers, models, package.json and test files, and identify implemented security measures and missing features without modifying the project.

**Files Examined:**
- Backend error and authentication middleware.
- Application and dashboard routes.
- Application and authentication controllers.
- User and Application models.
- Validation utilities.
- Token and cookie utilities.
- `backend/server.js`
- `backend/package.json`
- Environment configuration.

**Key Learnings:**

1. **Error Handling:** Express uses centralized error middleware to handle validation errors, malformed MongoDB IDs, duplicate records, malformed JSON and server errors.
2. **Authentication:** JWT authentication uses HttpOnly cookies. Missing, invalid or expired tokens result in HTTP 401 responses.
3. **Password Security:** Passwords are hashed using bcrypt before being stored in MongoDB.
4. **Ownership Verification:** Application database queries include the authenticated user's ID to prevent unauthorized access to another user's records.
5. **Input Validation:** Express Validator checks incoming data, while Mongoose schema validation provides an additional layer of protection.
6. **Field Whitelisting:** The `pickFields()` function accepts only allowed application fields and prevents clients from modifying protected fields such as `userId`.
7. **Security Configuration:** Helmet, CORS, secure cookie options and authentication rate limiting are implemented.
8. **Search Security:** User-supplied search and location input is escaped before being used in regular expressions.
9. **Testing Review:** CodeZero reported that no automated backend test files or test framework were configured. The existing npm test script is only a placeholder.
10. **Security Gaps:** The review identified missing automated tests, limited rate limiting, missing structured error logging and a potentially tracked environment file.

**Technical Concepts Learned:**
- Express error-handling middleware.
- HTTP status codes and validation errors.
- JWT authentication and cookie security.
- bcrypt password hashing.
- MongoDB ownership verification.
- Input sanitization and field whitelisting.
- Helmet, CORS and rate limiting.
- Automated API testing and security reviews.

**Modification Status:** CodeZero performed a code review only. No project files were modified, created or deleted.

**Outcome:** Identified existing backend security measures and areas requiring improvement before production deployment.