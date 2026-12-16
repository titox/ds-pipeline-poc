import assert from "node:assert/strict";
import { test } from "node:test";
import { trustedRequest } from "./versions.mjs";

test("trustedRequest: same-origin JSON only", () => {
  const ok = { "content-type": "application/json", "sec-fetch-site": "same-origin", host: "localhost:8010" };
  assert.equal(trustedRequest(ok), true);
  assert.equal(trustedRequest({ ...ok, "content-type": "text/plain;charset=UTF-8" }), false, "simple CORS request refused");
  assert.equal(trustedRequest({ ...ok, "sec-fetch-site": "cross-site" }), false);
  assert.equal(trustedRequest({ "content-type": "application/json", origin: "https://evil.example", host: "localhost:8010" }), false);
  assert.equal(trustedRequest({ "content-type": "application/json", origin: "http://localhost:8010", host: "localhost:8010" }), true);
  assert.equal(trustedRequest({ "content-type": "application/json", host: "localhost:8010" }), true, "curl without browser headers");
});
