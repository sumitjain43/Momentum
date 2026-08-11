"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { marketingNavItems } from "@/config/navigation";
import { APP_NAME } from "@/constants/app";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function MarketingNav() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          {APP_NAME}
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {marketingNavItems.map((item) => (
            <a key={item.href} href={item.href} className="text-sm text-muted-foreground transition hover:text-foreground">
              {item.title}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <Button asChild={Link} href="/dashboard">
              Dashboard
            </Button>
          ) : (
            <>
              <Button asChild={Link} href="/login" variant="ghost" className="hidden sm:inline-flex">
                Login
              </Button>
              <Button asChild={Link} href="/register">
                Get Started
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
