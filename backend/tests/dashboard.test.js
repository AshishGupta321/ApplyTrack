const request = require("supertest");
const app = require("../app");
const db = require("./db");

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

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

describe("Dashboard API", () => {
  test("requires login (401)", async () => {
    expect((await request(app).get("/api/dashboard/stats")).status).toBe(401);
  });

  test("empty account returns zeros", async () => {
    const agent = await newAgent("a@test.com");
    const res = await agent.get("/api/dashboard/stats");
    expect(res.status).toBe(200);
    expect(res.body.stats.total).toBe(0);
    expect(res.body.stats.byStatus.Applied).toBe(0);
  });

  test("counts only my applications and updates after changes", async () => {
    const agent = await newAgent("a@test.com");
    const other = await newAgent("b@test.com");

    await agent.post("/api/applications").send({ companyName: "A", jobRole: "x", status: "Applied" });
    await agent.post("/api/applications").send({ companyName: "B", jobRole: "x", status: "Applied" });
    const offer = await agent.post("/api/applications").send({ companyName: "C", jobRole: "x", status: "Offer" });
    await other.post("/api/applications").send({ companyName: "Z", jobRole: "x", status: "Rejected" });

    let stats = (await agent.get("/api/dashboard/stats")).body.stats;
    expect(stats.total).toBe(3);
    expect(stats.byStatus.Applied).toBe(2);
    expect(stats.offers).toBe(1);
    expect(stats.rejected).toBe(0); // the other user's record is not counted
    expect(stats.recent).toHaveLength(3);

    await agent.delete(`/api/applications/${offer.body.application._id}`);
    stats = (await agent.get("/api/dashboard/stats")).body.stats;
    expect(stats.total).toBe(2);
    expect(stats.offers).toBe(0);
  });
});