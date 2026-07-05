import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";

let server;
let baseUrl;

before(async () => {
  const config = loadConfig({
    NODE_ENV: "test",
    SUPABASE_URL: "https://project-ref.supabase.co",
    CORS_ORIGIN: "http://localhost:5173",
    MISTRAL_API_KEY: "test",
  });
  const app = createApp({
    config,
    mistralClient: { async complete() { return "unused"; } },
    authVerifier: {
      async verifyAccessToken() {
        return { userId: "user-1", email: "student@example.com" };
      },
    },
  });

  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function getPage(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return {
    status: response.status,
    headers: response.headers,
    body: await response.text(),
  };
}

describe("public pages", () => {
  it("serves the landing page at /", async () => {
    const result = await getPage("/");

    assert.equal(result.status, 200);
    assert.equal(result.headers.get("content-type"), "text/html; charset=utf-8");
    assert.equal(result.headers.get("cache-control"), "public, max-age=300");
    assert.match(result.body, /<h1>Mabuh AI<\/h1>/);
    assert.match(result.body, /Student wellbeing companion/);
    assert.match(result.body, /A simple app for student check-ins/);
    assert.match(result.body, /What it helps with/);
    assert.match(result.body, /href="\/privacy"/);
    assert.match(result.body, /href="\/terms"/);
    assert.match(result.body, /\/app-logo-light\.svg/);
    assert.doesNotMatch(result.body, /\/chat/);
    assert.doesNotMatch(result.body, /\/achievements/);
    assert.doesNotMatch(result.body, /\/health/);
    assert.doesNotMatch(result.body, /\/ready/);
  });

  it("serves the privacy policy at /privacy", async () => {
    const result = await getPage("/privacy");

    assert.equal(result.status, 200);
    assert.equal(result.headers.get("content-type"), "text/html; charset=utf-8");
    assert.match(result.body, /Privacy Policy \| Mabuh AI/);
    assert.match(result.body, /Last updated:/);
    assert.match(result.body, /AI companion and reflections: free Mistral AI/);
    assert.match(result.body, /Children's privacy/);
    assert.doesNotMatch(result.body, /Children&amp;#39;s privacy/);
    assert.match(result.body, /href="\/terms"/);
  });

  it("serves the terms and conditions at /terms", async () => {
    const result = await getPage("/terms");

    assert.equal(result.status, 200);
    assert.equal(result.headers.get("content-type"), "text/html; charset=utf-8");
    assert.match(result.body, /Terms & Conditions \| Mabuh AI/);
    assert.match(result.body, /Accepting these terms/);
    assert.match(result.body, /Governing law/);
    assert.match(result.body, /href="\/privacy"/);
  });
});
