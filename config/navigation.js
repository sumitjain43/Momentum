import { BarChart3, Bot, CheckSquare, CreditCard, Flag, Flame, Goal, LayoutDashboard, LifeBuoy, Lightbulb, Medal, Settings, Share2, Shield, User } from "lucide-react";

export const appNavItems = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "AI Dashboard", href: "/ai", icon: Bot },
  { title: "AI Suggestions", href: "/ai/suggestions", icon: Lightbulb },
  { title: "Tasks", href: "/task", icon: CheckSquare },
  { title: "Habits", href: "/habit", icon: Flame },
  { title: "Goals", href: "/goal", icon: Goal },
  { title: "Analytics", href: "/analytics", icon: BarChart3 },
  { title: "Badges", href: "/badges", icon: Medal },
  { title: "Billing", href: "/billing", icon: CreditCard },
  { title: "Referrals", href: "/referrals", icon: Share2 },
  { title: "Support", href: "/support", icon: LifeBuoy },
  { title: "Profile", href: "/profile", icon: User },
  { title: "Settings", href: "/settings", icon: Settings },
  { title: "Admin", href: "/admin", icon: Shield },
  { title: "Feature Flags", href: "/admin/feature-flags", icon: Flag }
];

export const marketingNavItems = [
  { title: "Features", href: "#features" },
  { title: "How it works", href: "#how-it-works" },
  { title: "Pricing", href: "/pricing" },
  { title: "FAQ", href: "#faq" }
];
