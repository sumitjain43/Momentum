import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Flame,
  Goal,
  Layers3,
  LockKeyhole,
  MessageSquare,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  Users
} from "lucide-react";
import { AiOrbitScene } from "@/components/landing/ai-orbit-scene";
import { MarketingNav } from "@/components/layout/marketing-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_DESCRIPTION } from "@/constants/app";

const productModules = [
  { icon: ClipboardCheck, title: "Smart tasks", text: "Priorities, deadlines, subtasks, notes, attachments, tags, pinning, favorites, and completion flow." },
  { icon: Flame, title: "Habit tracking", text: "Daily, weekly, and monthly habits with streaks, reminders, pause states, and progress logs." },
  { icon: Goal, title: "Goal planning", text: "Turn big outcomes into visible progress with categories, milestones, priorities, and deadlines." },
  { icon: CalendarDays, title: "Calendar view", text: "See tasks, habits, reminders, and goal deadlines in one organized schedule." },
  { icon: BarChart3, title: "Analytics", text: "Completion rates, productivity summaries, streak health, trends, and focus insights." },
  { icon: Trophy, title: "Achievements", text: "Badges and milestones make progress feel visible, rewarding, and worth continuing." },
  { icon: Search, title: "Universal search", text: "Find tasks, habits, goals, categories, badges, profile details, and activity logs quickly." },
  { icon: Settings2, title: "Personal settings", text: "Theme, timezone, preferences, notifications, privacy, and account controls." }
];

const benefits = [
  { icon: Layers3, title: "Everything connected", text: "Tasks, habits, goals, calendar, and analytics reinforce each other instead of living in separate tools." },
  { icon: Clock3, title: "Built for daily use", text: "Quick actions, clean statuses, fast search, and focused dashboards reduce friction every morning." },
  { icon: ShieldCheck, title: "Production foundation", text: "Secure auth, validation, rate limiting, structured APIs, and scalable services are already in place." }
];

const workflow = [
  "Capture tasks and routines",
  "Plan the day from your dashboard",
  "Track habits and goal progress",
  "Review momentum with analytics"
];

const faqs = [
  ["Is Momentum only a task app?", "No. It combines tasks, habits, goals, calendar planning, achievements, analytics, settings, and search in one workspace."],
  ["Can users sign up now?", "Yes. The foundation includes authentication and profile flow so visitors can create an account and start using the product."],
  ["Is AI already active?", "Not yet. The foundation is prepared for AI integration in the next phase without exposing unfinished AI features now."],
  ["Will it work on mobile?", "The interface is responsive and designed for quick planning, review, and progress tracking across screen sizes."]
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_28%),radial-gradient(circle_at_top_right,_rgba(167,139,250,0.2),_transparent_30%),linear-gradient(135deg,_hsl(var(--background))_0%,_hsl(var(--background))_100%)] text-foreground">
      <MarketingNav />
      <main>
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,hsl(var(--primary)/0.16),transparent_32%),radial-gradient(circle_at_82%_12%,hsl(var(--accent)/0.14),transparent_30%)]" />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8 lg:py-13">
            <div className="flex flex-col justify-center">
              <Badge className="w-fit rounded-full border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium">New era of personal productivity</Badge>
              <h1 className="mt-6 max-w-4xl bg-gradient-to-r from-foreground via-primary to-fuchsia-500 bg-clip-text text-4xl font-semibold leading-[0.95] text-transparent sm:text-6xl lg:text-7xl">
                Organize your day, build better habits, and turn goals into visible progress.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
                Momentum blends calm design, focused workflows, and powerful tracking into one slick workspace that feels good to open every day.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild={Link} href="/register" size="lg" className="rounded-full bg-gradient-to-r from-primary via-sky-500 to-fuchsia-500 px-6 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_18px_45px_rgba(59,130,246,0.3)] transition hover:scale-[1.02] hover:brightness-110">
                  Start free <ArrowRight className="h-4 w-4" />
                </Button>
                <Button asChild={Link} href="#features" size="lg" variant="outline" className="rounded-full border-white/20 bg-white/5 backdrop-blur-sm hover:bg-white/10">
                  Explore features <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                {[
                  "AI-ready foundation",
                  "Modern UI",
                  "Built for consistency"
                ].map((pill) => (
                  <span key={pill} className="rounded-full border border-primary/20 bg-background/70 px-3 py-2 text-sm font-medium text-foreground shadow-sm">
                    {pill}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                {[
                  { label: "Live sync", value: "24/7" },
                  { label: "Focus mode", value: "On" },
                  { label: "Momentum", value: "High" }
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 backdrop-blur">
                    <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">{stat.label}</p>
                    <p className="mt-1 text-sm font-semibold">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-primary/20 via-transparent to-accent/20 blur-3xl" />
              <div className="relative rounded-[2rem] border border-white/10 bg-card/70 p-3 shadow-[0_20px_80px_rgba(15,23,42,0.18)] backdrop-blur-xl">
                <AiOrbitScene />
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl rounded-[2rem] border border-primary/10 bg-gradient-to-br from-primary/5 to-transparent p-8">
            <Badge className="w-fit rounded-full border-primary/20 bg-primary/10 px-3 py-1">Why sign up?</Badge>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Everything users need to see what Momentum can do.</h2>
            <p className="mt-4 text-muted-foreground">{APP_DESCRIPTION}</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {productModules.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="group border border-border/70 bg-card/70 transition duration-300 hover:-translate-y-2 hover:border-primary/30 hover:shadow-[0_18px_50px_rgba(59,130,246,0.12)]">
                  <CardHeader>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-accent/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-6 text-muted-foreground">{feature.text}</CardContent>
                  <div className="px-6 pb-6 text-xs font-medium uppercase tracking-[0.24em] text-primary/70">0{index + 1}</div>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="border-y border-border/60 bg-muted/40 py-16">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div key={benefit.title} className="rounded-2xl border border-border/70 bg-card/80 p-6 shadow-sm backdrop-blur">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold">{benefit.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{benefit.text}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div className="rounded-[2rem] border border-primary/10 bg-gradient-to-br from-card to-background p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <Badge className="w-fit rounded-full border-primary/20 bg-primary/10 px-3 py-1">How it works</Badge>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">A simple loop for daily consistency.</h2>
            <p className="mt-4 text-muted-foreground">
              The homepage now feels like a real product experience, so signing up feels like the natural next step.
            </p>
            <div className="mt-8 grid gap-3">
              {workflow.map((step, index) => (
                <div key={step} className="flex items-center gap-4 rounded-2xl border border-border/70 bg-background/70 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-violet-500 text-sm font-semibold text-primary-foreground">
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold">{step}</h3>
                    <p className="text-sm text-muted-foreground">Clear progress, clean actions, and calm review moments keep the loop moving.</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-center rounded-[2rem] border border-primary/10 bg-card/80 p-8 shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
            <Badge className="w-fit rounded-full border-accent/20 bg-accent/10 px-3 py-1">Motion that tells the story</Badge>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Your AI character becomes the face of the workspace.</h2>
            <p className="mt-4 text-muted-foreground">
              The experience feels less like a brochure and more like a living product preview. Visitors see an animated assistant coordinating the modules they will unlock after signup.
            </p>
            <div className="mt-8 grid gap-3">
              {[
                [MessageSquare, "Feels personal", "The assistant presents Momentum as a companion, not another empty dashboard."],
                [Star, "Creates curiosity", "Moving modules make visitors wonder what happens inside the app after account creation."],
                [Sparkles, "Ready for AI phase", "The visual language prepares users for future AI planning without claiming unfinished AI features."]
              ].map(([Icon, title, text]) => (
                <div key={title} className="flex gap-4 rounded-2xl border border-border/70 bg-background/70 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-border/60 bg-card/70 py-16">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              ["12+", "REST modules"],
              ["100%", "validated input"],
              ["8", "product areas"],
              ["0", "AI gimmicks yet"]
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-border/70 bg-background/70 p-6 text-center shadow-sm">
                <p className="text-4xl font-semibold">{value}</p>
                <p className="mt-2 text-sm text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
            <div className="rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary via-violet-600 to-slate-900 p-8 text-primary-foreground shadow-[0_20px_70px_rgba(59,130,246,0.25)]">
              <Sparkles className="h-8 w-8" />
              <h2 className="mt-5 text-3xl font-semibold">A workspace that feels worth opening every day.</h2>
              <p className="mt-4 max-w-2xl text-primary-foreground/80">
                Visitors can see the whole promise before logging in: plan the day, protect routines, measure progress, earn achievements, and keep everything searchable.
              </p>
              <Button asChild size="lg" className="mt-8 rounded-full bg-background text-foreground hover:bg-background/90">
                <Link href="/register">
                  Create your account <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {[
                [Users, "For focused builders", "Students, creators, founders, and professionals who want one clear command center."],
                [LockKeyhole, "Privacy-conscious", "Authentication, secure defaults, and protected user-owned data paths are part of the foundation."]
              ].map(([Icon, title, text]) => (
                <Card key={title} className="border-border/70 bg-card/80">
                  <CardHeader>
                    <Icon className="h-5 w-5 text-primary" />
                    <CardTitle>{title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-6 text-muted-foreground">{text}</CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="border-y border-border/60 bg-muted/40 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-md rounded-[2rem] border border-primary/10 bg-card/80 p-6 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Momentum Starter</h3>
                  <p className="text-sm text-muted-foreground">For personal productivity</p>
                </div>
                <Badge className="rounded-full bg-primary/10 text-primary">Free</Badge>
              </div>
              <div className="mt-6 space-y-3">
                {["Tasks, habits, goals, and calendar", "Analytics, achievements, and badges", "Universal search and secure profile"].map((item) => (
                  <p key={item} className="flex items-center gap-2 text-sm">
                    <BadgeCheck className="h-4 w-4 text-success" />
                    {item}
                  </p>
                ))}
              </div>
              <Button asChild size="lg" className="mt-6 w-full rounded-full">
                <Link href="/register">Sign up free</Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <Badge className="mx-auto w-fit rounded-full border-primary/20 bg-primary/10 px-3 py-1">FAQ</Badge>
            <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Questions before creating an account?</h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {faqs.map(([question, answer]) => (
              <Card key={question} className="border-border/70 bg-card/80">
                <CardHeader>
                  <CardTitle className="text-base">{question}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-6 text-muted-foreground">{answer}</CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="border-t border-border/60 bg-card/70 py-16">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_0.8fr] lg:px-8">
            <div>
              <Badge className="w-fit rounded-full border-primary/20 bg-primary/10 px-3 py-1">Stay updated</Badge>
              <h2 className="mt-4 text-3xl font-semibold">Get product updates as Momentum grows.</h2>
              <p className="mt-3 text-muted-foreground">Notifications, AI planning, and smarter coaching can plug into this foundation next.</p>
            </div>
            <form className="flex flex-col gap-3 sm:flex-row lg:self-end">
              <label className="sr-only" htmlFor="newsletter-email">Email address</label>
              <input
                id="newsletter-email"
                className="h-12 flex-1 rounded-full border border-border/70 bg-background px-4 text-sm outline-none transition focus:ring-2 focus:ring-ring"
                placeholder="you@example.com"
                type="email"
              />
              <Button type="submit" size="lg" className="rounded-full">
                Notify me <Bell className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </section>
      </main>
      <footer className="border-t border-border/60 py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Momentum. Build Better Habits. Achieve Bigger Goals.</p>
          <div className="flex gap-4">
            <a href="#features" className="transition hover:text-foreground">Features</a>
            <a href="#pricing" className="transition hover:text-foreground">Pricing</a>
            <a href="#faq" className="transition hover:text-foreground">FAQ</a>
            <Link href="/login" className="transition hover:text-foreground">Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
