import { requireAdminPage } from "@/lib/admin-guard";
import { AdminDashboardPage } from "@/features/admin/admin-dashboard-page";

export default async function Page() {
  await requireAdminPage();
  return <AdminDashboardPage />;
}
