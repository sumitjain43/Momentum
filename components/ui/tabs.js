"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }) {
  return <TabsPrimitive.List className={cn("inline-flex rounded-md bg-muted p-1", className)} {...props} />;
}

export function TabsTrigger({ className, ...props }) {
  return <TabsPrimitive.Trigger className={cn("rounded-sm px-3 py-1.5 text-sm font-medium data-[state=active]:bg-background", className)} {...props} />;
}

export const TabsContent = TabsPrimitive.Content;
