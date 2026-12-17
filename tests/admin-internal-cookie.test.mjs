import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

const dependencies = {
  "@/lib/auth": `
    export const adminRequest = async () => true;
    export const credentialsReady = () => true;
    export const verifyCredentials = (name, password) => name === "test" && password === "match";
    export const setSession = async () => {};
  `,
  "@/lib/http": `
    export const sameOrigin = () => true;
    export const rateLimit = async () => true;
    export const readJson = (request) => request.json();
  `,
};
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (Object.hasOwn(dependencies, specifier))
      return {
        shortCircuit: true,
        url:
          "data:text/javascript," + encodeURIComponent(dependencies[specifier]),
      };
    return nextResolve(
      specifier === "next/server" ? "next/server.js" : specifier,
      context,
    );
  },
});
const { POST } = await import("../app/api/admin/login/route.ts");
hooks.deregister();

test("운영 로그인 성공에만 GTM이 읽을 수 있는 2년 쿠키를 발급한다", async (t) => {
  const original = process.env.NODE_ENV;
  t.after(() => {
    if (original === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = original;
  });
  const login = (body) =>
    POST(
      new Request("http://localhost/api/admin/login", { method: "POST", body }),
    );
  process.env.NODE_ENV = "production";
  const success = await login(
    JSON.stringify({ username: "test", password: "match" }),
  );
  assert.equal(success.status, 200);
  const cookie = success.headers.get("set-cookie");
  assert.match(cookie, /^aio_internal=1;/);
  for (const attribute of [
    /;\s*Path=\//i,
    /;\s*Max-Age=63072000/i,
    /;\s*SameSite=Lax/i,
    /;\s*Secure(?:;|$)/i,
  ])
    assert.match(cookie, attribute);
  assert.doesNotMatch(cookie, /HttpOnly/i);

  const wrongPassword = await login(
    JSON.stringify({ username: "test", password: "wrong" }),
  );
  const malformed = await login("{");
  assert.equal(wrongPassword.status, 401);
  assert.equal(malformed.status, 400);
  for (const response of [wrongPassword, malformed])
    assert.equal(response.headers.get("set-cookie"), null);

  process.env.NODE_ENV = "development";
  const local = await login(
    JSON.stringify({ username: "test", password: "match" }),
  );
  assert.equal(local.status, 200);
  assert.doesNotMatch(local.headers.get("set-cookie"), /;\s*Secure(?:;|$)/i);
});
