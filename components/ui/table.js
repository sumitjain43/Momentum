import { cn } from "@/lib/utils";

export function Table({ className, ...props }) {
  return <table className={cn("w-full text-sm", className)} {...props} />;
}

export function Th({ className, ...props }) {
  return <th className={cn("border-b px-3 py-2 text-left font-medium text-muted-foreground", className)} {...props} />;
}

export function Td({ className, ...props }) {
  return <td className={cn("border-b px-3 py-3", className)} {...props} />;
}
