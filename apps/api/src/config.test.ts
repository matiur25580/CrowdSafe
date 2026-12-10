import { afterEach, describe, expect, it, vi } from "vitest";

const DEVELOPMENT_AUTH_SECRET =
  "local-development-secret-change-before-deployment-123456";

async function loadConfig() {
  vi.resetModules();
  return import("./config.js");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("environment authentication secret validation", () => {
  it("keeps the development-only fallback available outside production", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("AUTH_SECRET", undefined);

    const { env } = await loadConfig();

    expect(env.AUTH_SECRET).toBe(DEVELOPMENT_AUTH_SECRET);
  });

  it("rejects a missing AUTH_SECRET in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", undefined);

    await expect(loadConfig()).rejects.toThrow(
      /AUTH_SECRET must be explicitly configured in production/,
    );
  });

  it("rejects a short AUTH_SECRET in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", "too-short");

    await expect(loadConfig()).rejects.toThrow(
      /AUTH_SECRET must be at least 32 characters/,
    );
  });

  it("rejects the known development fallback in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", DEVELOPMENT_AUTH_SECRET);

    await expect(loadConfig()).rejects.toThrow(
      /development value or recognizable placeholder/,
    );
  });

  it("rejects the checked-in example secret in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv(
      "AUTH_SECRET",
      "local-development-secret-change-before-deploying-123456",
    );

    await expect(loadConfig()).rejects.toThrow(
      /development value or recognizable placeholder/,
    );
  });

  it("rejects recognizable placeholder secrets in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv(
      "AUTH_SECRET",
      "please-change-me-before-deploying-this-placeholder-secret",
    );

    await expect(loadConfig()).rejects.toThrow(
      /development value or recognizable placeholder/,
    );
  });

  it("accepts an explicitly configured high-entropy production secret", async () => {
    const productionSecret =
      "b6d3c5f8a1e94720c4d6b8f0a2e5c7d9f1a3b5c7d9e2f4a6b8c0d2e4f6a8c0e2";

    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AUTH_SECRET", productionSecret);

    const { env } = await loadConfig();

    expect(env.AUTH_SECRET).toBe(productionSecret);
  });
});
