import { cloneElement, isValidElement } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-primary text-primary-foreground shadow-soft hover:bg-primary/90",
  secondary: "bg-muted text-foreground hover:bg-muted/80",
  outline: "border bg-background hover:bg-muted",
  ghost: "hover:bg-muted",
  destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90"
};

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "h-10 w-10"
};

export function Button({ className, variant = "primary", size = "md", asChild, ...props }) {
  const baseClassName = cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className
  );

  if (asChild && isValidElement(props.children)) {
    return cloneElement(props.children, {
      ...props,
      className: cn(baseClassName, props.children.props.className),
      suppressHydrationWarning: true
    });
  }

  const Comp = typeof asChild === "string" || typeof asChild === "function" ? asChild : "button";

  return (
    <Comp
      suppressHydrationWarning
      className={baseClassName}
      {...props}
    />
  );
}
