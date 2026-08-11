"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";

export const Dropdown = DropdownMenu.Root;
export const DropdownTrigger = DropdownMenu.Trigger;

export function DropdownContent({ className, ...props }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content className={cn("z-50 min-w-44 rounded-md border bg-card p-1 shadow-soft", className)} sideOffset={8} {...props} />
    </DropdownMenu.Portal>
  );
}

export function DropdownItem({ className, ...props }) {
  return <DropdownMenu.Item className={cn("cursor-pointer rounded-sm px-3 py-2 text-sm outline-none hover:bg-muted", className)} {...props} />;
}
