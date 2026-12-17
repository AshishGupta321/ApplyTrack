const request = require("supertest");
const app = require("../app");
const db = require("./db");

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const valid = {
  name: "Test User",
  email: "test@example.com",
  password: "Passw0rd1",
  confirmPassword: "Passw0rd1",
};

describe("Auth API", () => {
  test("registers a valid user, sets an HttpOnly cookie, hides the password", async () => {
    const res = await request(app).post("/api/auth/register").send(valid);
    expect(res.status).toBe(201);
    expect(res.headers["set-cookie"][0]).toMatch(/HttpOnly/);
    expect(res.body.user.email).toBe("test@example.com");
    expect(res.body.user.password).toBeUndefined();
  });

  test("rejects a duplicate email (409)", async () => {
    await request(app).post("/api/auth/register").send(valid);
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...valid, email: "TEST@example.com" });
    expect(res.status).toBe(409);
  });

  test("rejects an invalid email (400)", async () => {
    const res = await request(app).post("/api/auth/register").send({ ...valid, email: "bad" });
    expect(res.status).toBe(400);
  });

  test("rejects a weak password (400)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...valid, password: "abc", confirmPassword: "abc" });
    expect(res.status).toBe(400);
  });

  test("rejects mismatched passwords (400)", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...valid, confirmPassword: "Different1" });
    expect(res.status).toBe(400);
  });

  test("rejects missing fields (400)", async () => {
    const res = await request(app).post("/api/auth/register").send({});
    expect(res.status).toBe(400);
  });

  test("logs in with valid credentials (200)", async () => {
    await request(app).post("/api/auth/register").send(valid);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: valid.email, password: valid.password });
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]).toBeDefined();
  });

  test("rejects a wrong password with a generic message (401)", async () => {
    await request(app).post("/api/auth/register").send(valid);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: valid.email, password: "Wrong1234" });
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Invalid email or password");
  });

  test("blocks NoSQL operator injection on login (400)", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: { $gt: "" }, password: "x" });
    expect(res.status).toBe(400);
  });

  test("protects /me, then allows it with a cookie, then blocks it after logout", async () => {
    const anonymous = await request(app).get("/api/auth/me");
    expect(anonymous.status).toBe(401);

    const agent = request.agent(app); // keeps cookies like a browser
    await agent.post("/api/auth/register").send(valid);

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe("test@example.com");

    const out = await agent.post("/api/auth/logout");
    expect(out.status).toBe(200);

    const after = await agent.get("/api/auth/me");
    expect(after.status).toBe(401);
  });
});