import bcrypt from "bcryptjs";
import crypto from "crypto";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { User } from "@/models/User";
import { ensurePersonalWorkspace } from "@/services/workspace.service";

function referralCode(name = "MOM") {
  const prefix = name.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase() || "MOM";
  return `${prefix}${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function createUser({ name, email, password, phone, referralCode: invitedByCode }) {
  await connectDb();
  const normalizedEmail = email.toLowerCase();
  const normalizedPhone = phone?.trim() || undefined;
  const existing = await User.findOne({ $or: [{ email: normalizedEmail }, ...(normalizedPhone ? [{ phone: normalizedPhone }] : [])] });
  if (existing) throw new AppError("An account already exists with these details.", 409);

  const passwordHash = await bcrypt.hash(password, 12);
  const referrer = invitedByCode ? await User.findOne({ referralCode: invitedByCode.toUpperCase() }).select("_id referralCode") : null;
  let user;
  try {
    user = await User.create({
      name,
      email: normalizedEmail,
      ...(normalizedPhone ? { phone: normalizedPhone } : {}),
      passwordHash,
      referralCode: referralCode(name),
      referredBy: referrer?._id || null
    });
    if (referrer) {
      const { Referral } = await import("@/models/Referral");
      const { processReferralRewards } = await import("@/services/referral-service");
      await Referral.findOneAndUpdate(
        { code: referrer.referralCode, email: normalizedEmail },
        { referrerId: referrer._id, referredUserId: user._id, code: referrer.referralCode, email: normalizedEmail, status: "successful", convertedAt: new Date() },
        { upsert: true }
      );
      await processReferralRewards(referrer._id);
    }
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError("An account already exists with these details.", 409);
    }
    throw error;
  }

  const workspace = await ensurePersonalWorkspace(user._id, user.timezone);
  user.defaultWorkspace = workspace._id;
  return user;
}

function hashResetToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function verifyCredentials(identifier, password) {
  await connectDb();
  const user = await User.findOne(userLookup(identifier)).select("+passwordHash");
  if (!user?.passwordHash) return null;
  if (["suspended", "banned", "deactivated", "deleted"].includes(user.accountStatus)) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;
  if (!user.defaultWorkspace) {
    const workspace = await ensurePersonalWorkspace(user._id, user.timezone);
    user.defaultWorkspace = workspace._id;
  }
  user.lastActiveAt = new Date();
  if (!user.referralCode) user.referralCode = referralCode(user.name);
  await user.save();
  return user;
}

function userLookup(identifier) {
  const normalizedIdentifier = identifier.trim();
  return normalizedIdentifier.includes("@")
    ? { email: normalizedIdentifier.toLowerCase() }
    : { phone: normalizedIdentifier };
}

export async function createPasswordReset({ identifier }) {
  await connectDb();
  const user = await User.findOne(userLookup(identifier));
  if (!user || ["suspended", "banned", "deactivated", "deleted"].includes(user.accountStatus)) {
    return null;
  }

  const token = crypto.randomBytes(32).toString("hex");
  user.passwordResetTokenHash = hashResetToken(token);
  user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();
  return { user, token };
}

export async function resetPassword({ token, password }) {
  await connectDb();
  const user = await User.findOne({
    passwordResetTokenHash: hashResetToken(token),
    passwordResetExpiresAt: { $gt: new Date() }
  }).select("+passwordHash +passwordResetTokenHash +passwordResetExpiresAt");

  if (!user) throw new AppError("This reset link is invalid or has expired.", 400);

  user.passwordHash = await bcrypt.hash(password, 12);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.lastActiveAt = new Date();
  await user.save();
  return user;
}

export async function updateUserProfile(userId, data) {
  await connectDb();
  return User.findByIdAndUpdate(userId, data, { new: true, runValidators: true });
}
