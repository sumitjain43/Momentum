import { requireAdminPage } from "@/lib/admin-guard";
import { FeatureFlagsPage } from "@/features/admin/feature-flags-page";

export default async function Page() {
  await requireAdminPage();
  return <FeatureFlagsPage />;
}
