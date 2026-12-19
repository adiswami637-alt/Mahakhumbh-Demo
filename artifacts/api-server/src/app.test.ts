import assert from "node:assert/strict";
import test from "node:test";

process.env.DATABASE_URL ||= "postgresql://test:test@127.0.0.1:5432/test";
process.env.CORS_ORIGIN ||= "http://localhost:5000";

const { default: app } = await import("./app");
const { handler: netlifyHandler } = await import("./netlifyHandler");

test("Netlify function routes API requests through Express", async () => {
  const body = JSON.stringify({ name: "", email: "bad", message: "" });
  const response = (await netlifyHandler(
    {
      httpMethod: "POST",
      path: "/api/contact",
      headers: {
        host: "project-faridabad.netlify.app",
        "content-type": "application/json",
        "content-length": String(Buffer.byteLength(body)),
        "x-forwarded-proto": "https",
      },
      body,
      isBase64Encoded: false,
      requestContext: { identity: { sourceIp: "127.0.0.1" } },
      queryStringParameters: {},
    },
    {},
  )) as { statusCode?: number };

  assert.equal(response.statusCode, 400);
});

test("rejects invalid contact submissions", async () => {
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert(address && typeof address !== "string");

  try {
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/contact`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "", email: "bad", message: "" }),
      },
    );
    assert.equal(response.status, 400);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("does not expose Express internals", async () => {
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert(address && typeof address !== "string");

  try {
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/unknown`,
    );
    assert.equal(response.status, 404);
    assert.equal(response.headers.get("x-powered-by"), null);
    const sameOrigin = `http://127.0.0.1:${address.port}`;
    const allowed = await fetch(`${sameOrigin}/api/unknown`, {
      headers: { origin: sameOrigin },
    });
    assert.equal(
      allowed.headers.get("access-control-allow-origin"),
      sameOrigin,
    );
    const denied = await fetch(`${sameOrigin}/api/unknown`, {
      headers: { origin: "https://attacker.example" },
    });
    assert.equal(denied.headers.get("access-control-allow-origin"), null);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("refuses admin access when identity configuration is missing", async () => {
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert(address && typeof address !== "string");

  try {
    const response = await fetch(
      `http://127.0.0.1:${address.port}/api/admin/overview`,
    );
    assert.equal(response.status, 503);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("serves the built public application", async () => {
  const server = app.listen(0);
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert(address && typeof address !== "string");

  try {
    const response = await fetch(
      `http://127.0.0.1:${address.port}/admin/families`,
    );
    assert.equal(response.status, 200);
    assert.match(await response.text(), /Project Faridabad/);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
