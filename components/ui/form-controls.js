"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({ className, ...props }) {
  return (
    <CheckboxPrimitive.Root className={cn("flex h-5 w-5 items-center justify-center rounded border bg-background", className)} {...props}>
      <CheckboxPrimitive.Indicator>
        <Check className="h-4 w-4" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export const RadioGroup = RadioGroupPrimitive.Root;
export function RadioItem({ className, ...props }) {
  return <RadioGroupPrimitive.Item className={cn("h-5 w-5 rounded-full border data-[state=checked]:border-primary data-[state=checked]:bg-primary", className)} {...props} />;
}

export const Select = SelectPrimitive.Root;
export function SelectTrigger({ children, className }) {
  return (
    <SelectPrimitive.Trigger className={cn("flex h-10 w-full items-center justify-between rounded-md border bg-background px-3 text-sm", className)}>
      {children}
      <SelectPrimitive.Icon>
        <ChevronDown className="h-4 w-4" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}
export const SelectValue = SelectPrimitive.Value;
export function SelectContent({ className, ...props }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content className={cn("z-50 rounded-md border bg-card p-1 shadow-soft", className)} {...props} />
    </SelectPrimitive.Portal>
  );
}
export function SelectItem({ className, ...props }) {
  return <SelectPrimitive.Item className={cn("cursor-pointer rounded-sm px-3 py-2 text-sm outline-none hover:bg-muted", className)} {...props} />;
}
