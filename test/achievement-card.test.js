import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import sharp from "sharp";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";

const GOOD_PAYLOAD = {
  level: 3,
  totalXp: 120,
  streak: 5,
  journeysCompleted: 7,
  milestoneLabel: "Steady skies",
  tierLabel: "Steady companion",
  nextMilestone: { label: "City hops", hint: "2 more flights" },
  xpPerLevel: 50,
  maxLevel: 10,
};

const FALLBACK_PAYLOAD = {
  level: 10,
  totalXp: 500,
  streak: 12,
  journeysCompleted: 24,
  xpPerLevel: 50,
  maxLevel: 10,
};

let server;
let baseUrl;

function makeAuthVerifier() {
  return {
    async verifyAccessToken(token) {
      if (token === "valid-user-token") {
        return { userId: "user-1", email: "student@example.com" };
      }
      throw new Error("invalid");
    },
  };
}

before(async () => {
  const config = loadConfig({
    NODE_ENV: "test",
    SUPABASE_URL: "https://project-ref.supabase.co",
    CORS_ORIGIN: "http://localhost:5173",
    MISTRAL_API_KEY: "test",
    CARD_RATE_LIMIT: "1000",
  });
  const app = createApp({
    config,
    mistralClient: { async complete() { return "unused"; } },
    authVerifier: makeAuthVerifier(),
  });
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function postCard(body, headers = {}) {
  const response = await fetch(`${baseUrl}/achievements/card`, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  const text = await response.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = undefined;
  }
  return { status: response.status, json, headers: response.headers };
}

describe("POST /achievements/card", () => {
  it("rejects requests without a bearer token with 401", async () => {
    const result = await postCard(GOOD_PAYLOAD);
    assert.equal(result.status, 401);
    assert.equal(result.json.error.code, "UNAUTHORIZED");
    assert.ok(result.json.error.requestId);
  });

  it("rejects requests with an invalid bearer token with 401", async () => {
    const result = await postCard(GOOD_PAYLOAD, {
      authorization: "Bearer not-a-real-jwt",
    });
    assert.equal(result.status, 401);
    assert.equal(result.json.error.code, "UNAUTHORIZED");
  });

  it("rejects malformed JSON with 400", async () => {
    const result = await postCard("{not-json", {
      authorization: "Bearer valid-user-token",
    });
    assert.equal(result.status, 400);
    assert.equal(result.json.error.code, "MALFORMED_JSON");
    assert.ok(result.json.error.requestId);
  });

  it("rejects missing required fields with 400", async () => {
    const result = await postCard({ level: 3 }, {
      authorization: "Bearer valid-user-token",
    });
    assert.equal(result.status, 400);
    assert.equal(result.json.error.code, "INVALID_REQUEST");
    assert.match(result.json.error.message, /totalXp/);
  });

  it("rejects an out-of-range level with 400", async () => {
    const result = await postCard(
      { ...GOOD_PAYLOAD, level: 99 },
      { authorization: "Bearer valid-user-token" },
    );
    assert.equal(result.status, 400);
    assert.equal(result.json.error.code, "INVALID_REQUEST");
    assert.match(result.json.error.message, /level must be between/);
  });

  it("rejects a non-integer level with 400", async () => {
    const result = await postCard(
      { ...GOOD_PAYLOAD, level: 2.5 },
      { authorization: "Bearer valid-user-token" },
    );
    assert.equal(result.status, 400);
    assert.equal(result.json.error.code, "INVALID_REQUEST");
  });

  it("rejects a non-string milestone label with 400", async () => {
    const result = await postCard(
      { ...GOOD_PAYLOAD, milestoneLabel: 42 },
      { authorization: "Bearer valid-user-token" },
    );
    assert.equal(result.status, 400);
    assert.equal(result.json.error.code, "INVALID_REQUEST");
  });

  it("rejects nextMilestone with missing fields with 400", async () => {
    const result = await postCard(
      { ...GOOD_PAYLOAD, nextMilestone: { label: "City" } },
      { authorization: "Bearer valid-user-token" },
    );
    assert.equal(result.status, 400);
    assert.equal(result.json.error.code, "INVALID_REQUEST");
  });

  it("rejects negative counters with 400", async () => {
    const result = await postCard(
      { ...GOOD_PAYLOAD, streak: -1 },
      { authorization: "Bearer valid-user-token" },
    );
    assert.equal(result.status, 400);
    assert.equal(result.json.error.code, "INVALID_REQUEST");
  });

  it("renders a 1080x1080 PNG for a known good payload", async () => {
    const result = await postCard(GOOD_PAYLOAD, {
      authorization: "Bearer valid-user-token",
    });
    assert.equal(result.status, 200);
    assert.equal(result.json.mimeType, "image/png");
    assert.equal(result.json.width, 1080);
    assert.equal(result.json.height, 1080);
    assert.equal(result.headers.get("cache-control"), "no-store");
    assert.equal(result.headers.get("content-type"), "application/json; charset=utf-8");

    const buffer = Buffer.from(result.json.imageBase64, "base64");
    const pngHeader = buffer.subarray(0, 8);
    assert.deepEqual(
      Array.from(pngHeader),
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
      "decoded buffer is not a PNG",
    );
    const metadata = await sharp(buffer).metadata();
    assert.equal(metadata.format, "png");
    assert.equal(metadata.width, 1080);
    assert.equal(metadata.height, 1080);
    assert.equal(metadata.space, "srgb");
  });

  it("renders a 1080x1080 PNG for the fallback copy payload", async () => {
    const result = await postCard(FALLBACK_PAYLOAD, {
      authorization: "Bearer valid-user-token",
    });
    assert.equal(result.status, 200);
    const buffer = Buffer.from(result.json.imageBase64, "base64");
    const metadata = await sharp(buffer).metadata();
    assert.equal(metadata.width, 1080);
    assert.equal(metadata.height, 1080);
  });

  it("does not include request body, token, or raw bytes in error logs", async () => {
    // Trigger a known validation error and assert the response carries no
    // request body content and no token echo.
    const result = await postCard(
      { level: "not-a-number", totalXp: 0, streak: 0, journeysCompleted: 0 },
      { authorization: "Bearer valid-user-token" },
    );
    assert.equal(result.status, 400);
    const serialized = JSON.stringify(result.json);
    assert.equal(serialized.includes("not-a-number"), false);
    assert.equal(serialized.includes("valid-user-token"), false);
  });
});
