import { isConfiguredAdminEmail } from "@/config/admin";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";

export async function getConfiguredAdminAccount(session) {
  const email = session?.user?.email?.trim().toLowerCase();
  if (!session?.user?.isAdmin || !isConfiguredAdminEmail(email)) return null;

  await connectDb();
  const user = await User.findOne({ email }).select("_id role accountStatus").lean();
  if (!user || user.role !== "admin" || user.accountStatus !== "active") return null;
  return user;
}
