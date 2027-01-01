import crypto from "node:crypto";

export function captureDedupeKey({ user, source = "manual", content = "", title = "" }) {
  return crypto.createHash("sha256").update([user, source, title, content].map((value) => String(value || "").trim().toLowerCase()).join("|"), "utf8").digest("hex");
}

export function conversionType(value) {
  if (!["task", "goal", "habit"].includes(value)) throw new Error("Unsupported inbox conversion type.");
  return value;
}
