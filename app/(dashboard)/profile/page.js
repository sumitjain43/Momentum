import { ProfileForm } from "@/features/profile/profile-form";
import { SubscriptionStatusCard } from "@/components/subscription/subscription-status-card";

export default function ProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Account</p>
        <h1 className="text-3xl font-semibold">Profile settings</h1>
      </div>
      <SubscriptionStatusCard />
      <ProfileForm />
    </div>
  );
}
