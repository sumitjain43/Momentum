import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const apiRoot = path.resolve("app/api");
const publicRoutes = new Set([
  "auth/[...nextauth]/route.js",
  "auth/forgot-password/route.js",
  "auth/register/route.js",
  "auth/reset-password/route.js",
  "health/route.js",
  "portal/[token]/route.js",
  "webhooks/razorpay/route.js"
]);
const guardTokens = [
  "requireAuth(",
  "requireAdmin(",
  "createCollectionHandlers(",
  "createItemHandlers(",
  "resolveSessionUserId(",
  "auth(",
  "authenticateDeveloperRequest(",
  "readClientPortalShare(",
  "verifyRazorpayWebhookSignature("
];

function routeFiles(directory = apiRoot) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? routeFiles(fullPath) : entry.name === "route.js" ? [fullPath] : [];
  });
}

test("every non-public API route declares an authentication or signed-token guard", () => {
  const unguarded = routeFiles().filter((file) => {
    const relative = path.relative(apiRoot, file).replaceAll(path.sep, "/");
    if (publicRoutes.has(relative)) return false;
    const source = fs.readFileSync(file, "utf8");
    return !guardTokens.some((token) => source.includes(token));
  });
  const relativeUnguarded = unguarded.map((file) => path.relative(apiRoot, file).replaceAll(path.sep, "/"));
  assert.deepEqual(relativeUnguarded, [], `Unguarded API routes: ${relativeUnguarded.join(", ")}`);
});
