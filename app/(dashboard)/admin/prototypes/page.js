import { requireAdminPage } from "@/lib/admin-guard";
import { PhaseZeroPrototypesPage } from "@/features/admin/phase-zero-prototypes-page";

export default async function PhaseZeroPrototypesRoute() {
  await requireAdminPage();
  return <PhaseZeroPrototypesPage />;
}
