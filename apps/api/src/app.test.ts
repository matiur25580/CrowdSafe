import {afterAll,beforeAll,beforeEach,describe,expect,it} from "vitest";import request from "supertest";import mongoose from "mongoose";import {createApp} from "./app.js";import {canTransitionIncident,canTransitionEmergencyStep,canApproveEmergencyProcedure} from "./operations.js";import {hashPassword,verifyPassword,issueAccessToken,verifyAccessToken,hashToken} from "./security.js";const app=createApp();afterAll(async()=>{if(mongoose.connection.readyState!==0)await mongoose.disconnect();});describe("CrowdSafe API foundation",()=>{it("exposes liveness without a database",async()=>{const r=await request(app).get("/api/v1/health/live");expect(r.status).toBe(200);expect(r.body.status).toBe("ok");});it("reports readiness unavailable when MongoDB is disconnected",async()=>{const r=await request(app).get("/api/v1/health/ready");expect(r.status).toBe(503);expect(r.body.status).toBe("not_ready");});it("publishes milestone capabilities",async()=>{const r=await request(app).get("/api/v1/platform");expect(r.status).toBe(200);expect(r.body.availability).toBe("milestone-4-emergency-coordination");expect(r.body.capabilities).toContain("drill-assurance");});it("returns a stable not-found envelope",async()=>{const r=await request(app).get("/unknown");expect(r.status).toBe(404);expect(r.body.error.code).toBe("NOT_FOUND");});it("rejects malformed JSON",async()=>{const r=await request(app).post("/api/v1/unknown").set("Content-Type","application/json").send("{");expect(r.status).toBe(400);});it("requires authentication for tenant resources",async()=>{const r=await request(app).get("/api/v1/venues");expect(r.status).toBe(401);});it("rejects invalid access tokens",async()=>{const r=await request(app).get("/api/v1/venues").set("Authorization","Bearer not-a-valid-token");expect(r.status).toBe(401);});it("hashes passwords with per-password salts",async()=>{const a=await hashPassword("a-long-password-value"),b=await hashPassword("a-long-password-value");expect(a).not.toBe(b);expect(await verifyPassword("a-long-password-value",a)).toBe(true);expect(await verifyPassword("wrong-password",a)).toBe(false);});it("signs and verifies short-lived access tokens",()=>{const token=issueAccessToken("507f1f77bcf86cd799439011");expect(verifyAccessToken(token)).toBe("507f1f77bcf86cd799439011");expect(verifyAccessToken(token+"x")).toBeNull();});it("stores only a one-way refresh-token digest",()=>{expect(hashToken("refresh-secret")).not.toBe("refresh-secret");});});
describe("CrowdSafe incident and occupancy operations",()=>{it("allows only valid incident response transitions",()=>{expect(canTransitionIncident("reported","acknowledged")).toBe(true);expect(canTransitionIncident("acknowledged","response_in_progress")).toBe(true);expect(canTransitionIncident("response_in_progress","contained")).toBe(true);expect(canTransitionIncident("contained","closed")).toBe(true);expect(canTransitionIncident("closed","reported")).toBe(false);expect(canTransitionIncident("reported","closed")).toBe(false);});it("requires authentication for incidents and occupancy observations",async()=>{const incidents=await request(app).get("/api/v1/incidents");expect(incidents.status).toBe(401);const create=await request(app).post("/api/v1/incidents").send({});expect(create.status).toBe(401);const occupancy=await request(app).get("/api/v1/occupancy/current?venueId=000000000000000000000001");expect(occupancy.status).toBe(401);});});

describe("CrowdSafe emergency procedure and drill workflow",()=>{it("requires independent approval for emergency procedures",()=>{expect(canApproveEmergencyProcedure("author-1","author-1")).toBe(false);expect(canApproveEmergencyProcedure("author-1","reviewer-2")).toBe(true);});it("allows only valid emergency action step transitions",()=>{expect(canTransitionEmergencyStep("pending","in_progress")).toBe(true);expect(canTransitionEmergencyStep("pending","skipped")).toBe(true);expect(canTransitionEmergencyStep("in_progress","completed")).toBe(true);expect(canTransitionEmergencyStep("completed","in_progress")).toBe(false);expect(canTransitionEmergencyStep("skipped","completed")).toBe(false);});it("requires authentication for emergency readiness records",async()=>{const procedures=await request(app).get("/api/v1/emergency-procedures");expect(procedures.status).toBe(401);const activations=await request(app).get("/api/v1/emergency-activations");expect(activations.status).toBe(401);const drills=await request(app).get("/api/v1/drills");expect(drills.status).toBe(401);});});

describe("CrowdSafe protected route authentication matrix",()=>{
  it.each([
    ["GET","/api/v1/venues"],["POST","/api/v1/venues"],
    ["GET","/api/v1/venues/000000000000000000000001/zones"],["POST","/api/v1/venues/000000000000000000000001/zones"],
    ["GET","/api/v1/capacity-plans"],["POST","/api/v1/capacity-plans"],
    ["PATCH","/api/v1/capacity-plans/000000000000000000000001/submit"],["PATCH","/api/v1/capacity-plans/000000000000000000000001/approve"],
    ["GET","/api/v1/incidents"],["POST","/api/v1/incidents"],["PATCH","/api/v1/incidents/000000000000000000000001/status"],
    ["POST","/api/v1/occupancy/observations"],["GET","/api/v1/occupancy/current?venueId=000000000000000000000001"],["GET","/api/v1/occupancy/observations"],
    ["GET","/api/v1/emergency-procedures"],["POST","/api/v1/emergency-procedures"],["PATCH","/api/v1/emergency-procedures/000000000000000000000001/approve"],
    ["POST","/api/v1/incidents/000000000000000000000001/activate-procedure"],
    ["GET","/api/v1/emergency-activations"],["PATCH","/api/v1/emergency-activations/000000000000000000000001/steps/STEP-1"],["PATCH","/api/v1/emergency-activations/000000000000000000000001/close"],
    ["GET","/api/v1/drills"],["POST","/api/v1/drills"],["PATCH","/api/v1/drills/000000000000000000000001/complete"],
    ["GET","/api/v1/audit-events"]
  ])("rejects unauthenticated %s %s",async(method,path)=>{
    const r=await request(app)[method.toLowerCase() as "get"|"post"|"patch"](path).send({});
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHENTICATED");
  });
  it("rejects a forged organization header without a bearer token",async()=>{
    const r=await request(app).get("/api/v1/venues").set("X-Organization-Id","507f1f77bcf86cd799439011");
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHENTICATED");
  });
  it("rejects malformed bearer tokens on protected routes",async()=>{
    const r=await request(app).get("/api/v1/incidents").set("Authorization","Bearer invalid.token.value").set("X-Organization-Id","507f1f77bcf86cd799439011");
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("INVALID_TOKEN");
  });
});


const mongoUri = process.env.MONGODB_URI;
const mongoIntegration = mongoUri ? describe : describe.skip;

mongoIntegration("CrowdSafe account and tenant revocation integration", () => {
  beforeAll(async () => {
    await mongoose.connect(mongoUri!);
  });
  beforeEach(async () => {
    await mongoose.connection.dropDatabase();
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).createIndexes()));
  });
  afterAll(async () => {
    await mongoose.disconnect();
  });

  async function register() {
    const response = await request(app).post("/api/v1/auth/register").send({
      organizationName: "CrowdSafe Integration",
      displayName: "Integration Owner",
      email: `revoke-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password: "CrowdSafe-Integration-Password-42!",
    });
    expect(response.status).toBe(201);
    return response.body as { accessToken: string; user: { id: string }; organization: { id: string } };
  }

  it("revokes an existing access token when its account is deleted even if a membership record remains", async () => {
    const session = await register();
    await mongoose.model("User").deleteOne({ _id: new mongoose.Types.ObjectId(session.user.id) });

    const response = await request(app)
      .get("/api/v1/venues")
      .set("Authorization", `Bearer ${session.accessToken}`)
      .set("X-Organization-Id", session.organization.id);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("ACCOUNT_REVOKED");
  });

  it("applies membership suspension immediately to an existing access token", async () => {
    const session = await register();
    await mongoose.model("Membership").updateOne(
      { userId: new mongoose.Types.ObjectId(session.user.id), organizationId: new mongoose.Types.ObjectId(session.organization.id) },
      { $set: { status: "suspended" } },
    );

    const response = await request(app)
      .get("/api/v1/venues")
      .set("Authorization", `Bearer ${session.accessToken}`)
      .set("X-Organization-Id", session.organization.id);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("TENANT_ACCESS_DENIED");
  });
});
