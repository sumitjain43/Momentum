"use client";

import Link from "next/link";
import { Brain, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function UnlockMomentumBrainModal({ open, onOpenChange, feature = "this feature" }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0">
        <div className="border-b bg-primary/10 p-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Brain className="h-5 w-5" />
          </div>
          <DialogTitle className="text-2xl">Unlock Momentum Brain</DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-6">
            Upgrade to unlock the full power of Momentum, including {feature}, AI suggested quizzes, deeper study memory, Future You, reports, and priority processing.
          </DialogDescription>
        </div>
        <div className="space-y-4 p-6">
          <div className="grid gap-2 text-sm text-muted-foreground">
            {["Unlimited AI conversations", "AI suggested quizzes every 6 hours", "Study focus memory and syllabus coaching"].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                {item}
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild={Link} href="/pricing" className="flex-1">
              Upgrade Now
            </Button>
            <DialogClose asChild>
              <Button variant="outline" className="flex-1">Maybe Later</Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
