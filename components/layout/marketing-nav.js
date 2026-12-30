"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowRight, Leaf, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { marketingNavItems } from "@/config/navigation";
import { APP_NAME } from "@/constants/app";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function MarketingNav() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="lp-nav">
      <div className="lp-nav-inner">
        <Link href="/" className="lp-nav-brand" onClick={() => setMenuOpen(false)}>
          <span className="lp-brand-mark">
            <Leaf className="h-4 w-4" />
          </span>
          <span>{APP_NAME}<small>MAKE ROOM TO GROW</small></span>
        </Link>
        <nav className="lp-nav-links" aria-label="Main navigation">
          {marketingNavItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.title}
            </a>
          ))}
        </nav>
        <div className="lp-nav-actions">
          <ThemeToggle />
          {isAuthenticated ? (
            <Button asChild={Link} href="/dashboard" className="lp-nav-cta">
              Your workspace <ArrowRight size={15} />
            </Button>
          ) : (
            <>
              <Link href="/login" className="lp-nav-login">Log in</Link>
              <Button asChild={Link} href="/register" className="lp-nav-cta">
                Get started <ArrowRight size={15} />
              </Button>
            </>
          )}
          <button
            type="button"
            className="lp-nav-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="lp-mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      <nav id="lp-mobile-navigation" className={`lp-mobile-nav${menuOpen ? " is-open" : ""}`} aria-label="Mobile navigation" aria-hidden={!menuOpen}>
        {marketingNavItems.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>
            {item.title}<ArrowRight size={14} />
          </a>
        ))}
        {!isAuthenticated ? (
          <Link href="/login" onClick={() => setMenuOpen(false)} tabIndex={menuOpen ? 0 : -1}>Log in <ArrowRight size={14} /></Link>
        ) : null}
      </nav>
    </header>
  );
}
