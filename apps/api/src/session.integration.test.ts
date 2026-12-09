import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "./app.js";
import { Membership, User } from "./models.js";

const app = createApp();
const mongoUri = process.env.MONGODB_URI;
const integration = mongoUri ? describe : describe.skip;

integration("CrowdSafe active-account session integration", () => {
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

  async function register(label: string) {
    const response = await request(app).post("/api/v1/auth/register").send({
      organizationName: `CrowdSafe ${label}`,
      displayName: `Test ${label}`,
      email: `${label.toLowerCase()}-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password: "CrowdSafe-Integration-Password-42!",
    });
    expect(response.status).toBe(201);
    return response.body as {
      user: { id: string };
      organization: { id: string };
      accessToken: string;
    };
  }

  it("invalidates an issued access token when its user account is deleted", async () => {
    const account = await register("DeletedAccount");
    const membership = await Membership.findOne({
      userId: new mongoose.Types.ObjectId(account.user.id),
      organizationId: new mongoose.Types.ObjectId(account.organization.id),
      status: "active",
    });
    expect(membership).toBeTruthy();

    await User.deleteOne({ _id: account.user.id });

    const response = await request(app)
      .get("/api/v1/me")
      .set("Authorization", `Bearer ${account.accessToken}`)
      .set("X-Organization-Id", account.organization.id);
    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("ACCOUNT_INACTIVE");
    expect(await Membership.exists({ _id: membership!._id })).toBeTruthy();
  });

  it("continues to reject suspended organization memberships", async () => {
    const account = await register("SuspendedMembership");
    await Membership.updateOne(
      {
        userId: new mongoose.Types.ObjectId(account.user.id),
        organizationId: new mongoose.Types.ObjectId(account.organization.id),
      },
      { $set: { status: "suspended" } },
    );

    const response = await request(app)
      .get("/api/v1/me")
      .set("Authorization", `Bearer ${account.accessToken}`)
      .set("X-Organization-Id", account.organization.id);
    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("TENANT_ACCESS_DENIED");
  });
});
