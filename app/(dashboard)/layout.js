import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/auth";
import { AppShell } from "@/components/layout/app-shell";
import { hostnameFromHostHeader, isLocalAuthBypassEnabled } from "@/lib/local-auth-bypass.mjs";

export default async function DashboardLayout({ children }) {
  const session = await auth();
  const requestHeaders = await headers();
  const hostname = hostnameFromHostHeader(requestHeaders.get("host"));
  const localDemoMode = !session?.user && isLocalAuthBypassEnabled(hostname);
  if (!session?.user && !localDemoMode) redirect("/login");
  return <AppShell localDemoMode={localDemoMode}>{children}</AppShell>;
}
