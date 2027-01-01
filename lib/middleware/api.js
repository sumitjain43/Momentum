import mongoose from "mongoose";
import crypto from "node:crypto";
import { auth } from "@/auth";
import { apiFailure } from "@/lib/api-response";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { connectDb } from "@/lib/db";
import { getConfiguredAdminAccount } from "@/lib/admin-identity";
import { User } from "@/models/User";
import { ensurePersonalWorkspace } from "@/services/workspace.service";

const buckets = new Map();
const MAX_BUCKETS = 10_000;

function clientIp(request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

function pruneExpiredBuckets(now) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export async function requireAuth() {
  const session = await auth();
  return resolveSessionUserId(session);
}

export async function resolveSessionUserId(session) {
  if (!session?.user?.id && !session?.user?.email) throw new AppError("Unauthorized", 401);
  await connectDb();

  if (session.user.id && mongoose.Types.ObjectId.isValid(session.user.id)) {
    const user = await User.findById(session.user.id).select("_id accountStatus defaultWorkspace timezone").lean();
    if (user && !["suspended", "banned", "deactivated", "deleted"].includes(user.accountStatus)) {
      if (!user.defaultWorkspace) await ensurePersonalWorkspace(user._id, user.timezone);
      return String(user._id);
    }
  }

  if (!session.user.email) throw new AppError("Authenticated user is not linked to an application account.", 401);
  const email = session.user.email.toLowerCase();
  const user = await User.findOneAndUpdate(
    { email },
    {
      $setOnInsert: {
        name: session.user.name || email.split("@")[0],
        email,
        image: session.user.image || "",
        accountStatus: "active"
      }
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).select("_id accountStatus defaultWorkspace timezone").lean();

  if (!user || ["suspended", "banned", "deactivated", "deleted"].includes(user.accountStatus)) throw new AppError("Account is not active.", 403);
  if (!user.defaultWorkspace) await ensurePersonalWorkspace(user._id, user.timezone);
  return String(user._id);
}

export async function requireAdmin() {
  const session = await auth();
  const user = await getConfiguredAdminAccount(session);
  if (!user) throw new AppError("Admin access required.", 403);
  return String(user._id);
}

export function validate(schema, value, message = "Invalid request.") {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new AppError(message, 422, parsed.error.flatten());
  return parsed.data;
}

export function rateLimit(request, key = "api", limit = 120, windowMs = 60_000) {
  const ip = clientIp(request);
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  pruneExpiredBuckets(now);
  const bucket = buckets.get(bucketKey) || { count: 0, resetAt: now + windowMs };
  if (bucket.resetAt <= now) {
    bucket.count = 0;
    bucket.resetAt = now + windowMs;
  }
  bucket.count += 1;
  buckets.set(bucketKey, bucket);
  if (bucket.count > limit) throw new AppError("Too many requests.", 429);
}

export function logRequest(request) {
  logger.info("API request", { method: request.method, path: request.nextUrl?.pathname });
}

export function securityHeaders(response) {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.headers.set("Cache-Control", "no-store, max-age=0");
  if (!response.headers.has("X-Request-Id")) response.headers.set("X-Request-Id", crypto.randomUUID());
  return response;
}

export function handleRouteError(error) {
  const status = error.statusCode || 500;
  if (status >= 500) logger.error(error.message, { stack: error.stack });
  const message = status === 500 && process.env.NODE_ENV === "production" ? "Something went wrong." : error.message;
  return apiFailure(message, error.details ? [error.details] : [], status);
}
