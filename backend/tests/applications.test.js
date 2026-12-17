const request = require("supertest");
const app = require("../app");
const db = require("./db");

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

// Registers a user and returns a cookie-keeping agent logged in as them
const newAgent = async (email) => {
  const agent = request.agent(app);
  await agent.post("/api/auth/register").send({
    name: "Test User",
    email,
    password: "Passw0rd1",
    confirmPassword: "Passw0rd1",
  });
  return agent;
};

const sample = {
  companyName: "Google",
  jobRole: "SWE Intern",
  employmentType: "Internship",
  location: "Bengaluru",
};

describe("Applications API", () => {
  test("requires login (401)", async () => {
    const res = await request(app).get("/api/applications");
    expect(res.status).toBe(401);
  });

  test("create ignores a client-supplied userId", async () => {
    const agent = await newAgent("a@test.com");
    const me = await agent.get("/api/auth/me");
    const res = await agent
      .post("/api/applications")
      .send({ ...sample, userId: "000000000000000000000000" });
    expect(res.status).toBe(201);
    expect(res.body.application.userId).toBe(me.body.user._id);
  });

  test("rejects missing required fields and invalid values (400)", async () => {
    const agent = await newAgent("a@test.com");
    expect((await agent.post("/api/applications").send({ jobRole: "Dev" })).status).toBe(400);
    expect((await agent.post("/api/applications").send({ ...sample, status: "Hired" })).status).toBe(400);
    expect((await agent.post("/api/applications").send({ ...sample, applicationUrl: "nope" })).status).toBe(400);
  });

  test("full lifecycle: list, get, update, change status, delete", async () => {
    const agent = await newAgent("a@test.com");
    const created = await agent.post("/api/applications").send(sample);
    const id = created.body.application._id;

    const list = await agent.get("/api/applications");
    expect(list.status).toBe(200);
    expect(list.body.applications).toHaveLength(1);

    const one = await agent.get(`/api/applications/${id}`);
    expect(one.body.application.companyName).toBe("Google");

    const updated = await agent.put(`/api/applications/${id}`).send({ jobRole: "SWE Intern II" });
    expect(updated.status).toBe(200);
    expect(updated.body.application.jobRole).toBe("SWE Intern II");

    const status = await agent.patch(`/api/applications/${id}/status`).send({ status: "Interview" });
    expect(status.body.application.status).toBe("Interview");

    const badStatus = await agent.patch(`/api/applications/${id}/status`).send({ status: "Nope" });
    expect(badStatus.status).toBe(400);

    const del = await agent.delete(`/api/applications/${id}`);
    expect(del.status).toBe(200);
    expect((await agent.get(`/api/applications/${id}`)).status).toBe(404);
  });

  test("search, status filter, type filter and pagination", async () => {
    const agent = await newAgent("a@test.com");
    await agent.post("/api/applications").send(sample);
    await agent.post("/api/applications").send({ companyName: "Amazon", jobRole: "SDE", employmentType: "Full-time", status: "Offer" });

    const search = await agent.get("/api/applications?search=goog");
    expect(search.body.applications).toHaveLength(1);

    const status = await agent.get("/api/applications?status=Offer");
    expect(status.body.applications).toHaveLength(1);
    expect(status.body.applications[0].companyName).toBe("Amazon");

    const type = await agent.get("/api/applications?employmentType=Internship");
    expect(type.body.applications).toHaveLength(1);

    const paged = await agent.get("/api/applications?limit=1");
    expect(paged.body.pagination.pages).toBe(2);
  });

  test("rejects non-string query parameters (400)", async () => {
    const agent = await newAgent("a@test.com");
    const res = await agent.get("/api/applications?search=a&search=b");
    expect(res.status).toBe(400);
  });

  test("malformed id is 400, unknown id is 404", async () => {
    const agent = await newAgent("a@test.com");
    expect((await agent.get("/api/applications/abc")).status).toBe(400);
    expect((await agent.get("/api/applications/507f1f77bcf86cd799439011")).status).toBe(404);
  });

  test("another user cannot read, update or delete my application (404)", async () => {
    const owner = await newAgent("owner@test.com");
    const other = await newAgent("other@test.com");
    const created = await owner.post("/api/applications").send(sample);
    const id = created.body.application._id;

    expect((await other.get(`/api/applications/${id}`)).status).toBe(404);
    expect((await other.put(`/api/applications/${id}`).send({ jobRole: "hacked" })).status).toBe(404);
    expect((await other.delete(`/api/applications/${id}`)).status).toBe(404);

    const otherList = await other.get("/api/applications");
    expect(otherList.body.applications).toHaveLength(0);

    const still = await owner.get(`/api/applications/${id}`);
    expect(still.body.application.jobRole).toBe("SWE Intern");
  });
});