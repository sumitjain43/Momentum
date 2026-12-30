"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Bell, ChevronRight, Command, Leaf, Menu, Search, X } from "lucide-react";
import { appNavItems } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { ProfileDropdown } from "@/components/layout/profile-dropdown";
import { PremiumStatusBadge } from "@/components/subscription/premium-status-badge";
import { HeaderStreakIndicator } from "@/components/activity/activity-widgets";

const navigationSections = [
  { label: "HOME", items: ["Dashboard"] },
  { label: "PLAN YOUR DAY", items: ["Tasks", "Habits", "Goals", "Calendar", "AI Dashboard", "AI Suggestions", "AI Agent"] },
  { label: "LOOK BACK", items: ["Analytics", "Badges"] },
  { label: "YOUR ACCOUNT", items: ["Billing", "Referrals", "Support", "Profile", "Settings"] },
  { label: "ADMINISTRATION", items: ["Admin"] }
];

export function AppShell({ children, localDemoMode = false }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [query, setQuery] = useState("");
  const isAdmin = session?.user?.isAdmin === true;
  const visibleItems = useMemo(() => appNavItems.filter((item) => !item.adminOnly || isAdmin), [isAdmin]);
  const filteredItems = useMemo(() => visibleItems.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())), [query, visibleItems]);
  const activePage = [...visibleItems]
    .sort((left, right) => right.href.length - left.href.length)
    .find((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href)));

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function closeMenus() {
    setCommandOpen(false);
    setMenuOpen(false);
    setQuery("");
  }

  const navigation = () => (
    <nav className="app-nav" aria-label="Workspace navigation">
      {navigationSections.map((section) => {
        const sectionItems = filteredItems.filter((item) => section.items.includes(item.title));
        if (!sectionItems.length) return null;
        return (
          <div className="app-nav-section" key={section.label}>
            <p className="app-nav-label">{section.label}</p>
            {sectionItems.map((item) => {
              const Icon = item.icon;
              const active = activePage?.href === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  aria-current={active ? "page" : undefined}
                  className={cn("app-nav-link", active && "is-active")}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.title}</span>
                  {active ? <ChevronRight className="app-nav-indicator h-3.5 w-3.5" /> : null}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );

  const brand = (mobile = false) => (
    <Link href="/dashboard" onClick={mobile ? closeMenus : undefined} className="app-brand">
      <span className="app-brand-mark"><Leaf className="h-4 w-4" /></span>
      <span>Momentum<small>MAKE ROOM TO GROW</small></span>
    </Link>
  );

  return (
    <div className="app-shell min-h-screen">
      <aside className="app-sidebar fixed inset-y-0 left-0 hidden w-64 p-4 lg:flex">
        {brand()}
        {navigation()}
        <div className="app-sidebar-note"><Leaf size={14} /><span>One thing at a time.<br /><strong>Your pace is the right pace.</strong></span></div>
      </aside>
      {menuOpen ? <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMenuOpen(false)} aria-hidden="true" /> : null}
      <aside className={cn("app-sidebar app-sidebar-mobile fixed inset-y-0 left-0 z-50 w-72 p-4 shadow-xl transition-transform lg:hidden", menuOpen ? "translate-x-0" : "-translate-x-full")}>
        <div className="app-sidebar-mobile-header">
          {brand(true)}
          <Button variant="ghost" size="icon" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X className="h-5 w-5" /></Button>
        </div>
        {navigation()}
        <div className="app-sidebar-note"><Leaf size={14} /><span>One thing at a time.<br /><strong>Your pace is the right pace.</strong></span></div>
      </aside>
      <div className="app-content-column lg:pl-64">
        <header className="app-header sticky top-0 z-30 flex h-16 items-center gap-3 px-4 sm:px-6">
          <Button variant="ghost" size="icon" className="app-mobile-menu lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open navigation">
            <Menu className="h-5 w-5" />
          </Button>
          <div className="app-breadcrumb hidden sm:flex"><span>Your space</span><ChevronRight size={13} /><strong>{activePage?.title || "Dashboard"}</strong></div>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="h-9 w-64 pl-9 pr-12" placeholder="Search Momentum" value={query} onChange={(event) => { setQuery(event.target.value); setCommandOpen(true); }} onFocus={() => setCommandOpen(true)} aria-label="Search pages" />
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border px-1.5 py-0.5 text-[10px] text-muted-foreground"><Command className="mr-0.5 inline h-3 w-3" />K</span>
            </div>
            {localDemoMode ? null : <HeaderStreakIndicator />}
            {localDemoMode ? null : <PremiumStatusBadge className="hidden md:inline-flex" />}
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell className="h-4 w-4" />
            </Button>
            <ThemeToggle />
            {localDemoMode ? (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/5 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-200">
                Local preview
              </span>
            ) : <ProfileDropdown />}
          </div>
        </header>
        <main className="app-main mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {localDemoMode ? (
            <div role="status" className="mb-5 rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
              Local UI preview only. API and admin authorization remain enabled; data-backed screens may show signed-out empty or error states.
            </div>
          ) : null}
          {children}
        </main>
      </div>
      {commandOpen ? <div className="app-command-overlay fixed inset-0 z-40" onClick={() => setCommandOpen(false)} aria-hidden="true"><div className="app-command-dialog mx-auto mt-24 w-[min(92vw,32rem)] rounded-xl border p-3 shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Quick navigation"><div className="mb-2 flex items-center gap-2 px-2 text-xs text-muted-foreground"><Search className="h-4 w-4" /> Quick navigation <span className="ml-auto">Esc to close</span></div><Input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a page..." />{query || commandOpen ? <div className="mt-2 max-h-80 overflow-y-auto">{navigation()}</div> : null}</div></div> : null}
    </div>
  );
}
