## 5. Automated Backend Testing – Jest and Supertest

The backend automated testing setup uses:

- **Jest:** Test runner.
- **Supertest:** Tests Express API endpoints.
- **MongoDB Memory Server:** Provides an isolated temporary database for tests.

Test suites:

- `tests/auth.test.js`
- `tests/applications.test.js`
- `tests/dashboard.test.js`

Command executed:

```bash
npm test
```

**Actual test results:**

```text
Test Suites: 3 passed, 3 total
Tests:       21 passed, 21 total
Snapshots:   0 total
Time:        8.109 s
```

**Result:** All 21 automated backend tests passed successfully.