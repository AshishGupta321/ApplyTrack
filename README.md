# TESTING

Tested by me locally on 16-17 Dec 2026 against a MongoDB Atlas database. Status codes below are the ones actually returned.

## 1. Authentication API (curl)

| # | Test | Expected | Actual | Result |
|---|---|---|---|---|
| 1 | Register valid | 201 | 201 | Pass |
| 2 | Duplicate email | 409 | 409 | Pass |
| 3 | Invalid email | 400 | 400 | Pass |
| 4 | Weak password | 400 | 400 | Pass |
| 5 | Passwords differ | 400 | 400 | Pass |
| 6 | Missing fields | 400 | 400 | Pass |
| 7 | Login wrong password | 401 | 401 | Pass |
| 8 | Login valid | 200 | 200 | Pass |
| 9 | /me without cookie | 401 | 401 | Pass |
| 10 | /me with cookie | 200 | 200 | Pass |
| 11 | Logout | 200 | 200 | Pass |
| 12 | /me after logout | 401 | 401 | Pass |
| 13 | NoSQL injection in login body | 400 | 400 | Pass |

Also verified: the login response sets `HttpOnly; SameSite=Lax` and contains no password field.

## 2. Application API (curl)

| # | Test | Expected | Actual | Result |
|---|---|---|---|---|
| 1 | Create valid | 201 | 201 | Pass |
| 2 | Missing companyName | 400 | 400 | Pass |
| 3 | Invalid URL | 400 | 400 | Pass |
| 4 | Invalid status | 400 | 400 | Pass |
| 5 | List all | 200 | 200 | Pass |
| 6 | Get one | 200 | 200 | Pass |
| 7 | Malformed id | 400 | 400 | Pass |
| 8 | Nonexistent id | 404 | 404 | Pass |
| 9 | Update | 200 | 200 | Pass |
| 10 | Change status | 200 | 200 | Pass |
| 11 | Invalid status via PATCH | 400 | 400 | Pass |
| 12 | Search "goog" | 200 | 200 | Pass |
| 13 | Filter by status | 200 | 200 | Pass |
| 14 | Filter by employment type | 200 | 200 | Pass |
| 15 | `?search[$ne]=x` | 400 | 200 | See bug 6 |
| 16 | No cookie | 401 | 401 | Pass |
| 17 | User B reads user A's application | 404 | 404 | Pass |
| 18 | User B updates it | 404 | 404 | Pass |
| 19 | User B deletes it | 404 | 404 | Pass |
| 20 | Owner deletes | 200 | 200 | Pass |
| 21 | Delete again | 404 | 404 | Pass |

User B's application list was empty (`"applications":[]`), confirming data isolation.

## 3. Dashboard

| Test | Result |
|---|---|
| Counts shown on the dashboard match the database | Pass (verified in the UI: 9 total, then 8 after deleting one) |
| Dashboard updates after deleting an application | Pass |
| Empty account shows the empty state | FILL |
| `/api/dashboard/stats` returns 401 without login | FILL |

## 4. Profile API

| Test | Expected | Actual |
|---|---|---|
| PUT /api/auth/profile without cookie | 401 | FILL |
| Name of 1 character | 400 | FILL |
| Valid name | 200 | FILL |
| Extra `email` field is ignored | email unchanged | FILL |

## 5. Frontend (manual, Chrome)

| Test | Result |
|---|---|
| Login and register pages render; register creates an account; login redirects to dashboard | Pass |
| Session persists on page refresh; logout returns to login | FILL |
| Protected route redirects to login when logged out | FILL |
| Form validation (required fields, backend URL error shown as toast) | Pass |
| Create, search, status change, edit, delete application | Pass (create, search, status change shown); FILL (edit, delete) |
| Details page | Pass |
| Dashboard charts and lists | Pass |
| Interviews page, outcome update saved | Pass |
| Follow-ups page, overdue/due-today display, mark done | Pass |
| Kanban board shows cards per status | Pass |
| Profile page loads; name update | FILL |
| Empty states (applications, dashboard) | FILL |
| Mobile layout (sidebar menu, scrolling tables) | FILL |
| Dark mode toggle persists after refresh | FILL |
| Browser console free of errors | FILL |

## 6. Automated tests (Jest + Supertest + mongodb-memory-server)

Command: `cd backend && npm test`

FILL: paste the real summary line, e.g. `Tests: N passed, N total`, or state honestly what failed or could not run.

## 7. Bugs found and fixed

| # | Bug | Cause | Fix |
|---|---|---|---|
| 1 | Server crashed at startup with `ReferenceError` | `require` lines for routes were placed below the code that used them in `server.js` | Moved all requires to the top, middleware and routes in the right order |
| 2 | `Cannot find module '../middleware/validateMiddleware'` | The file had not been created | Created the file |
| 3 | Registration showed "Passwords do not match" although both fields were identical | The frontend did not send `confirmPassword`, and the backend validator compares it with `password` | Send `confirmPassword` in the register request |
| 4 | `querySrv ECONNREFUSED` when connecting to Atlas | Node's DNS resolver failed on the machine's IPv6 link-local DNS | Set `dns.setServers(["8.8.8.8","1.1.1.1"])` in `server.js` |
| 5 | "Could not connect to any servers in your MongoDB Atlas cluster" | My current IP was not in the Atlas Network Access list | Allowed access in Atlas Network Access |
| 6 | Query-injection test returned 200, not 400 | Express 5 does not build nested objects from `?search[$ne]=x`, so the parameter is ignored and no operator reaches MongoDB | Test expectation corrected; array-style `?search=a&search=b` is rejected with 400 |
| 7 | Tailwind reset changed heading weights and spacing on the login page | Preflight resets browser defaults | Restored the needed styles in `App.css` |

## 8. Known limitations

- No automated frontend tests; the UI was tested manually.
- Not tested on real mobile devices, only on Chrome's responsive mode.
- Not load-tested; pagination is capped at 50 items per request.
- Dashboard "upcoming" ranges depend on the server's current date and UTC date handling.
