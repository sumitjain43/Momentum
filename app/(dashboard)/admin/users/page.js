import { requireAdminPage } from "@/lib/admin-guard";
import { AdminUsersPage } from "@/features/admin/admin-users-page";

export default async function Page() {
  await requireAdminPage();
  return <AdminUsersPage />;
}
