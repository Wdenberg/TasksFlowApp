import assert from "node:assert/strict";
import { test } from "node:test";
import axios, { AxiosError } from "axios";
import { createApiClient } from "../src/services/api-client.ts";

const primary = "https://primary.example";
const fallback = "https://alternate.example";
const credentials = { email: "member@example.test", password: "test-password" };

function fixture(handle) {
  const requests = [];
  let expired = 0;
  const adapter = axios.defaults.adapter;
  axios.defaults.adapter = async config => {
    requests.push(config);
    assert.equal(config.withCredentials, true);
    const result = await handle(config) ?? {};
    const status = result.status ?? 200;
    const response = { config, status, headers: {}, statusText: "", data: result.data };
    if (status >= 400) throw new AxiosError("HTTP " + status, undefined, config, null, response);
    return response;
  };
  const client = createApiClient(primary, fallback, async () => { expired++; });
  axios.defaults.adapter = adapter;
  return { client, requests, expired: () => expired };
}

const csrf = { data: { headerName: "X-XSRF-TOKEN", token: "csrf" } };
const token = (accessToken, sessionId = "one") => ({ data: { accessToken, sessionId, tokenType: "Bearer" } });

test("simultaneous and delayed 401s replay each write once after a single rotation", async () => {
  const delayed = Promise.withResolvers();
  const { client, requests } = fixture(async config => {
    if (config.url.endsWith("/csrf")) return csrf;
    assert.equal(config.headers.get("X-XSRF-TOKEN"), "csrf");
    if (config.url.endsWith("/login")) return token("first");
    if (config.url.endsWith("/refresh")) return token("second");
    if (config.headers.get("Authorization") === "Bearer first") {
      if (config.url === "/late") await delayed.promise;
      return { status: 401 };
    }
    assert.equal(config.headers.get("Authorization"), "Bearer second");
    assert.deepEqual(JSON.parse(config.data), { title: "test" });
  });
  await client.login(credentials, "Android");
  const write = path => client.api.put(path, { title: "test" });
  const late = write("/late");
  await Promise.all([write("/first"), write("/second")]);
  delayed.resolve();
  await late;
  assert.equal(requests.filter(r => r.url.endsWith("/refresh")).length, 1);
  assert.equal(requests.filter(r => r.method === "put").length, 6);
});

test("403 propagates and a failed refresh clears the session only on 401", async () => {
  let refreshStatus = 503;
  const { client, requests, expired } = fixture(config => {
    if (config.url.endsWith("/csrf")) return csrf;
    if (config.url.endsWith("/login")) return token("first");
    if (config.url.endsWith("/refresh")) return { status: refreshStatus };
    return { status: config.url === "/forbidden" ? 403 : 401 };
  });
  await client.login(credentials, "iOS");
  await assert.rejects(client.api.get("/forbidden"), error => error.response?.status === 403);
  assert(!requests.some(r => r.url.endsWith("/refresh")));
  await assert.rejects(client.api.get("/tasks"), error => error.response?.status === 503);
  assert.equal(expired(), 0);
  refreshStatus = 401;
  await assert.rejects(client.api.get("/tasks"), error => error.response?.status === 401);
  assert.equal(expired(), 1);
  assert.equal(client.getSessionId(), undefined);
});

test("a write is never replayed in another session or retried twice", async () => {
  let session = "one";
  const { client, requests, expired } = fixture(config => {
    if (config.url.endsWith("/csrf")) return csrf;
    if (config.url.endsWith("/login")) return token("first");
    if (config.url.endsWith("/refresh")) return token("second", session);
    return { status: 401 };
  });
  await client.login(credentials, "Web");
  await assert.rejects(client.api.delete("/tasks/1"));
  assert.equal(requests.filter(r => r.url === "/tasks/1").length, 2);
  session = "two";
  await assert.rejects(client.api.delete("/tasks/2"));
  assert.equal(requests.filter(r => r.url === "/tasks/2").length, 1);
  assert.equal(expired(), 1);
});

test("login fallback pins restore, Bearer requests and logout to the selected host", async () => {
  const { client, requests } = fixture(config => {
    if (config.baseURL === primary) throw new AxiosError("offline", "ERR_NETWORK", config);
    if (config.url.endsWith("/csrf")) return csrf;
    if (config.url.endsWith("/login")) return token("first");
    if (config.url.endsWith("/refresh")) return token("restored");
    assert.equal(config.headers.get("Authorization"), "Bearer restored");
  });
  const route = await client.login(credentials, "Android");
  assert.equal(route, fallback);
  client.reset();
  await client.restore(route);
  await client.api.get("/api/v1/auth/devices");
  await client.logout();
  assert.equal(client.getSessionId(), undefined);
  assert(requests.slice(1).every(r => r.baseURL === fallback));
});

test("a masked server failure is reported as 500 without refreshing or replaying the write", async () => {
  const masked = { status: 401, data: { status: 401, instance: "/error" } };
  let loginFails = true;
  const { client, requests, expired } = fixture(config => {
    if (config.url.endsWith("/csrf")) return csrf;
    if (config.url.endsWith("/login")) return loginFails ? masked : token("first");
    return masked;
  });
  await assert.rejects(client.login(credentials, "Android"), error => error.response?.status === 500);
  loginFails = false;
  await client.login(credentials, "Android");
  await assert.rejects(client.api.put("/profile", {}), error => error.response?.status === 500);
  assert.equal(requests.filter(r => r.url === "/profile").length, 1);
  assert(!requests.some(r => r.url.endsWith("/refresh")));
  assert.equal(expired(), 0);
});
