import "dotenv/config";
import { z } from "zod";

const DEVELOPMENT_AUTH_SECRET =
  "local-development-secret-change-before-deployment-123456";
const PLACEHOLDER_SECRET_PATTERN =
  /(?:change[-_ ]?(?:me|before|this)|placeholder|example|development|default)/i;

const schema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    MONGODB_URI: z
      .string()
      .default("mongodb://127.0.0.1:27017/crowdsafe"),
    WEB_ORIGIN: z.string().url().default("http://localhost:5173"),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
      .default("info"),
    AUTH_SECRET: z.string().optional(),
  })
  .superRefine((value, context) => {
    if (value.NODE_ENV !== "production") return;

    if (!value.AUTH_SECRET) {
      context.addIssue({
        code: "custom",
        path: ["AUTH_SECRET"],
        message:
          "AUTH_SECRET must be explicitly configured in production; the development default is not allowed",
      });
      return;
    }

    if (value.AUTH_SECRET.length < 32) {
      context.addIssue({
        code: "custom",
        path: ["AUTH_SECRET"],
        message: "AUTH_SECRET must be at least 32 characters in production",
      });
    }

    if (
      value.AUTH_SECRET === DEVELOPMENT_AUTH_SECRET ||
      PLACEHOLDER_SECRET_PATTERN.test(value.AUTH_SECRET)
    ) {
      context.addIssue({
        code: "custom",
        path: ["AUTH_SECRET"],
        message:
          "AUTH_SECRET must not be a development value or recognizable placeholder in production",
      });
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(
    "Invalid environment configuration: " +
      parsed.error.issues
        .map((issue) => issue.path.join(".") + ": " + issue.message)
        .join("; "),
  );
}

export const env = {
  ...parsed.data,
  AUTH_SECRET: parsed.data.AUTH_SECRET ?? DEVELOPMENT_AUTH_SECRET,
};
