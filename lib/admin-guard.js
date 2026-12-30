import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getConfiguredAdminAccount } from "@/lib/admin-identity";

export async function requireAdminPage() {
  const session = await auth();
  if (!await getConfiguredAdminAccount(session)) notFound();
}
