import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { connectDb } from "@/lib/db";
import { resolveSessionUserId } from "@/lib/middleware/api";
import { User } from "@/models/User";

export async function requireAdminPage() {
  const session = await auth();
  if (!session?.user?.id && !session?.user?.email) notFound();
  await connectDb();
  const userId = await resolveSessionUserId(session);
  const user = await User.findById(userId).select("role accountStatus").lean();
  if (!user || user.role !== "admin" || user.accountStatus !== "active") notFound();
}
