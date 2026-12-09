import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "./app.js";
import { Membership, User } from "./models.js";

const app = createApp();
const mongoUri = process.env.MONGODB_URI;
const integration = mongoUri ? describe : describe.skip;

integration("CrowdSafe account deletion session integration", () => {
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

  it("rejects a valid access token after the associated user account is deleted", async () => {
    const registration = await request(app).post("/api/v1/auth/register").send({
      organizationName: "CrowdSafe Account Deletion",
      displayName: "Synthetic Account",
      email: `deleted-${Date.now()}-${Math.random().toString(16).slice(2)}@example.test`,
      password: "CrowdSafe-Integration-Password-42!",
    });
    expect(registration.status).toBe(201);
    const { user, organization, accessToken } = registration.body as {
      user: { id: string };
      organization: { id: string };
      accessToken: string;
    };

    const membership = await Membership.findOne({ userId: user.id, organizationId: organization.id, status: "active" });
    expect(membership).toBeTruthy();
    await User.deleteOne({ _id: user.id });

    const response = await request(app)
      .get("/api/v1/me")
      .set("Authorization", `Bearer ${accessToken}`)
      .set("X-Organization-Id", organization.id);

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe("ACCOUNT_REVOKED");
    expect(await Membership.exists({ _id: membership!._id })).toBeTruthy();
  });
});
