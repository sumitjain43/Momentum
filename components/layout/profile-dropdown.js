"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { LogOut, User } from "lucide-react";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/dropdown";
import { Button } from "@/components/ui/button";

function getInitials(name) {
  const parts = (name || "Momentum User").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileDropdown() {
  const { data } = useSession();
  return (
    <Dropdown>
      <DropdownTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Profile" className="overflow-hidden rounded-full border border-border/70">
          {data?.user?.image ? (
            <img src={data.user.image} alt="Profile" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted text-xs font-semibold text-foreground">
              {getInitials(data?.user?.name)}
            </div>
          )}
        </Button>
      </DropdownTrigger>
      <DropdownContent align="end">
        <div className="px-3 py-2 text-sm">
          <p className="font-medium">{data?.user?.name || "Momentum User"}</p>
          <p className="truncate text-muted-foreground">{data?.user?.email || "Signed in"}</p>
        </div>
        <DropdownItem asChild>
          <Link href="/profile">Profile</Link>
        </DropdownItem>
        <DropdownItem onSelect={() => signOut({ callbackUrl: "/" })}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
