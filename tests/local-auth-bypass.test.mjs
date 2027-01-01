import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  hostnameFromHostHeader,
  isLocalAuthBypassEnabled
} from "../lib/local-auth-bypass.mjs";

describe("local auth bypass", () => {
  it("allows only explicitly enabled development requests on loopback hosts", () => {
    const env = { NODE_ENV: "development", MOMENTUM_LOCAL_AUTH_BYPASS: "true" };

    assert.equal(isLocalAuthBypassEnabled("localhost", env), true);
    assert.equal(isLocalAuthBypassEnabled("127.0.0.1", env), true);
    assert.equal(isLocalAuthBypassEnabled("::1", env), true);
    assert.equal(isLocalAuthBypassEnabled("10.160.147.192", env), false);
    assert.equal(isLocalAuthBypassEnabled("", env), false);
  });

  it("is disabled in production or unless explicitly opted in", () => {
    assert.equal(isLocalAuthBypassEnabled("localhost", { NODE_ENV: "production", MOMENTUM_LOCAL_AUTH_BYPASS: "true" }), false);
    assert.equal(isLocalAuthBypassEnabled("localhost", { NODE_ENV: "development" }), false);
  });

  it("extracts only exact loopback hosts from Host headers", () => {
    assert.equal(hostnameFromHostHeader("localhost:3000"), "localhost");
    assert.equal(hostnameFromHostHeader("127.0.0.1:3000"), "127.0.0.1");
    assert.equal(hostnameFromHostHeader("[::1]:3000"), "::1");
    assert.equal(hostnameFromHostHeader("10.160.147.192:3000"), "10.160.147.192");
    assert.equal(hostnameFromHostHeader("localhost.example.com:3000"), "localhost.example.com");
    assert.equal(hostnameFromHostHeader("[broken"), "");
  });
});
