"use client";

/* global document, IntersectionObserver */

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  CircleCheck,
  Clock3,
  Flame,
  Goal,
  Layers3,
  Leaf,
  LockKeyhole,
  Search,
  ShieldCheck,
  Sprout,
  Sun,
  Target,
  Trophy,
  Zap
} from "lucide-react";
import { MomentumLandscape } from "@/components/landing/momentum-landscape";
import { MarketingNav } from "@/components/layout/marketing-nav";
import { Button } from "@/components/ui/button";

const productModules = [
  { icon: Target, title: "Tasks with direction", text: "Turn a noisy to-do list into clear priorities, useful deadlines, and the next action that matters.", number: "01", accent: "blue" },
  { icon: Flame, title: "Habits that feel doable", text: "Build a steady rhythm with flexible schedules, streaks, reminders, and progress you can actually see.", number: "02", accent: "orange" },
  { icon: Goal, title: "Goals that move forward", text: "Break meaningful outcomes into milestones and small wins that fit into the day you have.", number: "03", accent: "violet" },
  { icon: CalendarDays, title: "A calendar with context", text: "Bring tasks, routines, and important dates into one view, so your plans feel connected.", number: "04", accent: "cyan" },
  { icon: BarChart3, title: "Progress you can understand", text: "Spot patterns in your consistency and momentum without getting lost in noisy dashboards.", number: "05", accent: "pink" },
  { icon: Search, title: "Everything within reach", text: "Search across your workspace and find the task, habit, goal, or note you need in seconds.", number: "06", accent: "green" }
];

const workflow = [
  { icon: Layers3, title: "Get it out of your head", text: "Capture tasks, routines, and goals in one calm workspace." },
  { icon: Target, title: "Choose what matters now", text: "Shape your day around a few meaningful next steps." },
  { icon: BarChart3, title: "Notice your progress", text: "Review your momentum and make tomorrow a little easier." }
];

const workspaceViews = {
  Today: {
    eyebrow: "YOUR NEXT MOVES",
    title: "A day with room to breathe.",
    score: "84",
    change: "+12% this week",
    rows: [
      ["01", "Finish the product brief", "FOCUS · 25 MIN"],
      ["02", "Take a proper lunch break", "WELLBEING · 30 MIN"],
      ["03", "Review weekly priorities", "PLANNING · 10 MIN"]
    ]
  },
  Habits: {
    eyebrow: "YOUR RHYTHM",
    title: "Small promises, kept often.",
    score: "5",
    change: "days in a row",
    rows: [
      ["✓", "Morning movement", "TODAY · COMPLETE"],
      ["✓", "Read for 20 minutes", "TODAY · COMPLETE"],
      ["○", "Write a quick reflection", "UP NEXT · 5 MIN"]
    ]
  },
  Goals: {
    eyebrow: "YOUR BIG PICTURE",
    title: "Steady progress adds up.",
    score: "68",
    change: "% toward your goal",
    rows: [
      ["01", "Launch the portfolio", "4 OF 6 MILESTONES"],
      ["02", "Build a reading habit", "18 OF 24 DAYS"],
      ["03", "Plan a weekend outdoors", "NEXT · PICK A DATE"]
    ]
  },
  Insights: {
    eyebrow: "YOUR MOMENTUM",
    title: "See what is working.",
    score: "4.2",
    change: "focused hours this week",
    rows: [
      ["↑", "Your best focus window", "9:00 – 11:00 AM"],
      ["↗", "Tasks completed", "UP 12% THIS WEEK"],
      ["✦", "A useful pattern", "ROUTINES HELP YOU START"]
    ]
  }
};

const faqs = [
  ["What is Momentum?", "Momentum brings tasks, habits, goals, and planning together in one workspace, helping you focus on the next meaningful move."],
  ["Is Momentum free to start?", "Yes. You can create a free account and start organizing your tasks, habits, and goals."],
  ["Can I use Momentum on mobile?", "Yes. The landing page and workspace are designed to adapt to smaller screens, so you can keep your plans close."],
  ["Can Momentum help me make better plans?", "Momentum brings your priorities and progress together, so it is easier to choose a useful next step."],
  ["Is my workspace private?", "Your account and workspace are protected by authentication, with data organized around your user account."]
];

const viewNames = Object.keys(workspaceViews);

function SectionLabel({ children }) {
  return (
    <p className="lp-eyebrow">
      <span className="lp-eyebrow-mark" />
      {children}
    </p>
  );
}

function WorkspacePreview({ activeView, onViewChange }) {
  const view = workspaceViews[activeView];

  return (
    <div className="lp-workspace">
      <aside className="lp-workspace-sidebar">
        <div className="lp-workspace-brand">
          <span className="lp-brand-mark"><Leaf size={15} /></span>
          <span>momentum</span>
        </div>
        <p className="lp-sidebar-caption">WORKSPACE</p>
        {viewNames.map((name, index) => {
          const Icon = [Target, Flame, Goal, BarChart3][index];
          return (
            <button
              key={name}
              type="button"
              onClick={() => onViewChange(name)}
              className={`lp-sidebar-link${activeView === name ? " is-active" : ""}`}
              aria-pressed={activeView === name}
            >
              <Icon size={15} />
              {name}
            </button>
          );
        })}
        <div className="lp-sidebar-profile">
          <span className="lp-profile-avatar">S</span>
          <span><strong>Your space</strong><small>Personal workspace</small></span>
        </div>
      </aside>
      <div className="lp-workspace-main">
        <div className="lp-workspace-topline">
          <span>YOUR PERSONAL SPACE</span>
          <span className="lp-live-status"><i /> YOUR SPACE</span>
        </div>
        <div className="lp-workspace-heading">
          <div>
            <p>{view.eyebrow}</p>
            <h3>{view.title}</h3>
          </div>
          <span className="lp-weather-mark"><Sun size={16} /></span>
        </div>
        <div className="lp-workspace-grid">
          <div className="lp-route-card">
            <div className="lp-card-heading"><span>DAILY ROUTE</span><span>···</span></div>
            <div className="lp-route-list">
              {view.rows.map(([number, text, meta], index) => (
                <div className="lp-route-row" key={text}>
                  <span className={`lp-route-check${index === 0 && activeView === "Today" ? " is-done" : ""}`}>{index === 0 && activeView === "Today" ? <Check size={11} /> : number}</span>
                  <span className="lp-route-copy"><strong>{text}</strong><small>{meta}</small></span>
                  <ArrowDownRight size={14} className="lp-route-arrow" />
                </div>
              ))}
            </div>
            <div className="lp-route-footer"><span>One step at a time</span><span>↗</span></div>
          </div>
          <div className="lp-score-card">
            <div className="lp-card-heading"><span>YOUR MOMENTUM</span><span className="lp-score-spark">✦</span></div>
            <div className="lp-score-value">{view.score}</div>
            <p>{view.change}</p>
            <div className="lp-score-track"><span style={{ width: `${activeView === "Habits" ? 72 : activeView === "Goals" ? 68 : activeView === "Insights" ? 81 : 84}%` }} /></div>
            <div className="lp-score-footer"><span><i className="lp-dot lp-dot-blue" />FOCUS</span><span><i className="lp-dot lp-dot-cyan" />RHYTHM</span><span><i className="lp-dot lp-dot-violet" />GROWTH</span></div>
          </div>
        </div>
        <div className="lp-workspace-bottom">
          <span><CircleCheck size={14} /> Your week is taking shape</span>
          <span>Made for real life <Leaf size={13} /></span>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeView, setActiveView] = useState("Today");

  useEffect(() => {
    const elements = document.querySelectorAll(".scroll-reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -32px" });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div id="top" className="landing-shell min-h-screen text-foreground">
      <div className="lp-reading-progress" style={{ width: `${scrollProgress}%` }} />
      <MarketingNav />
      <main>
        <section className="lp-hero">
          <div className="lp-hero-grid" aria-hidden="true" />
          <div className="lp-hero-glow lp-hero-glow-one" aria-hidden="true" />
          <div className="lp-hero-glow lp-hero-glow-two" aria-hidden="true" />
          <div className="lp-container lp-hero-layout">
            <div className="lp-hero-copy">
              <SectionLabel>A calmer way to move forward</SectionLabel>
              <h1>Make room for <span>what matters.</span></h1>
              <p className="lp-hero-description">
                Your tasks, habits, and goals—finally moving in the same direction. Meet the workspace that turns good intentions into steady momentum.
              </p>
              <div className="lp-hero-actions">
                <Button asChild={Link} href="/register" size="lg" className="lp-button-primary">
                  Start building momentum <ArrowRight size={16} />
                </Button>
                <a href="#how-it-works" className="lp-text-link">See how it works <ArrowDownRight size={15} /></a>
              </div>
              <div className="lp-hero-proof">
                <div className="lp-proof-icons" aria-hidden="true">
                  <span><Target size={14} /></span><span><Flame size={14} /></span><span><Goal size={14} /></span>
                </div>
                <p><strong>One space.</strong> A little progress, every day.</p>
              </div>
            </div>
            <div className="lp-hero-visual">
              <div className="lp-visual-orbit lp-visual-orbit-one" aria-hidden="true" />
              <div className="lp-visual-orbit lp-visual-orbit-two" aria-hidden="true" />
              <div className="lp-orbit-scene-frame">
                <MomentumLandscape />
              </div>
              <div className="lp-float-note lp-float-note-top">
                <span className="lp-note-icon"><Zap size={14} /></span>
                <span><strong>Find your focus</strong><small>One meaningful move</small></span>
              </div>
              <div className="lp-float-note lp-float-note-bottom">
                <span className="lp-note-check"><Check size={13} /></span>
                <span><strong>Progress, not pressure</strong><small>Your pace is the right pace</small></span>
              </div>
              <span className="lp-visual-caption">YOUR PERSONAL MOMENTUM SYSTEM <span>✳</span></span>
            </div>
          </div>
          <div className="lp-container lp-hero-bottom">
            <span>ONE WORKSPACE, CONNECTED</span>
            <div><span>Tasks</span><i /> <span>Habits</span><i /> <span>Goals</span><i /> <span>Reflection</span></div>
            <a href="#features" aria-label="Scroll to explore features"><ArrowDownRight size={18} /></a>
          </div>
        </section>

        <section className="lp-intro scroll-reveal">
          <div className="lp-container lp-intro-grid">
            <SectionLabel>Less juggling. More living.</SectionLabel>
            <div>
              <h2>Productivity shouldn&apos;t feel like <span>another job.</span></h2>
              <p>Momentum brings your plans into focus, connects the dots between them, and gives you a place to notice how far you&apos;ve come.</p>
            </div>
            <div className="lp-intro-side">
              <span className="lp-intro-index">01 <i /> 03</span>
              <p>Designed for real days—not ideal ones.</p>
              <a href="#how-it-works">A more human rhythm <ArrowRight size={14} /></a>
            </div>
          </div>
        </section>

        <section className="lp-showcase scroll-reveal" id="workspace">
          <div className="lp-container">
            <div className="lp-section-heading lp-showcase-heading">
              <div>
                <SectionLabel>Your day, in perspective</SectionLabel>
                <h2>Everything in its <span>right place.</span></h2>
              </div>
              <p>Switch between the views that keep your plans connected—from the next small task to the bigger picture.</p>
            </div>
            <div className="lp-showcase-frame">
              <div className="lp-showcase-toolbar">
                <div className="lp-window-controls"><i /><i /><i /></div>
                <span className="lp-window-title">momentum / your workspace</span>
                <span className="lp-window-status"><i /> PRIVATE SPACE</span>
              </div>
              <div className="lp-showcase-content">
                <div className="lp-view-tabs" role="group" aria-label="Workspace preview">
                  {viewNames.map((name) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={activeView === name}
                      onClick={() => setActiveView(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <WorkspacePreview activeView={activeView} onViewChange={setActiveView} />
              </div>
            </div>
            <div className="lp-showcase-footnote"><span><Leaf size={14} /> A preview of your connected workspace</span><span>Explore the views above <ArrowDownRight size={14} /></span></div>
          </div>
        </section>

        <section className="lp-features scroll-reveal" id="features">
          <div className="lp-container">
            <div className="lp-section-heading lp-features-heading">
              <div>
                <SectionLabel>Built around your life</SectionLabel>
                <h2>One place for the <span>whole picture.</span></h2>
              </div>
              <p>Tasks, habits, goals, and reflection work better when they are part of the same picture. Momentum keeps your plans connected and your next step close.</p>
            </div>
            <div className="lp-feature-grid">
              {productModules.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article key={feature.title} className={`lp-feature-card accent-${feature.accent}`}>
                    <div className="lp-feature-top"><span className="lp-feature-icon"><Icon size={18} /></span><span>{feature.number}</span></div>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                    <span className="lp-feature-arrow"><ArrowDownRight size={17} /></span>
                    <div className="lp-feature-decoration" aria-hidden="true" />
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="lp-method scroll-reveal" id="how-it-works">
          <div className="lp-container lp-method-layout">
            <div className="lp-method-copy">
              <SectionLabel>A rhythm that feels like yours</SectionLabel>
              <h2>Small steps.<br /><span>Real momentum.</span></h2>
              <p>No complicated system to maintain. Just a few thoughtful moments that make it easier to begin, continue, and look back with pride.</p>
              <Button asChild={Link} href="/register" size="lg" className="lp-button-primary">
                Find your rhythm <ArrowRight size={16} />
              </Button>
            </div>
            <div className="lp-step-list">
              {workflow.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article className="lp-step" key={step.title}>
                    <span className="lp-step-number">0{index + 1}</span>
                    <span className="lp-step-icon"><Icon size={18} /></span>
                    <div><h3>{step.title}</h3><p>{step.text}</p></div>
                    <ArrowDownRight size={17} className="lp-step-arrow" />
                  </article>
                );
              })}
              <div className="lp-method-note"><Clock3 size={15} /><span>Progress at your own pace. Always.</span></div>
            </div>
          </div>
        </section>

        <section className="lp-principles scroll-reveal">
          <div className="lp-container lp-principles-grid">
            <div><span className="lp-principle-mark"><Target size={17} /></span><h3>Clarity over clutter</h3><p>Keep the important things close and the noise out of the way.</p></div>
            <div><span className="lp-principle-mark"><ShieldCheck size={17} /></span><h3>Progress without pressure</h3><p>Build consistency around your real life, not someone else&apos;s routine.</p></div>
            <div><span className="lp-principle-mark"><Trophy size={17} /></span><h3>Make growth visible</h3><p>Celebrate the small wins that turn into something bigger.</p></div>
          </div>
        </section>

        <section className="lp-pricing scroll-reveal" id="pricing">
          <div className="lp-container lp-pricing-layout">
            <div>
              <SectionLabel>A good place to begin</SectionLabel>
              <h2>Your next chapter<br />starts <span>right here.</span></h2>
              <p>Start with the essentials. Make Momentum your own, one day at a time.</p>
              <div className="lp-pricing-assurance"><LockKeyhole size={15} /><span>Your workspace. Your pace. Your progress.</span></div>
            </div>
            <div className="lp-plan-card">
              <div className="lp-plan-top"><span className="lp-plan-icon"><Sprout size={18} /></span><span>YOUR STARTING POINT</span></div>
              <h3>Momentum Starter</h3>
              <p className="lp-plan-price">Free <span>to get moving</span></p>
              <p className="lp-plan-description">Everything you need to bring your day into focus.</p>
              <ul>
                {["Tasks, habits, and goals", "A connected daily workspace", "Progress and momentum insights", "A place to build your rhythm"].map((item) => (
                  <li key={item}><span><Check size={12} /></span>{item}</li>
                ))}
              </ul>
              <Button asChild={Link} href="/register" size="lg" className="lp-button-primary lp-plan-button">
                Create your free workspace <ArrowRight size={16} />
              </Button>
              <p className="lp-plan-footnote">No pressure. Just a fresh start.</p>
            </div>
          </div>
        </section>

        <section className="lp-faq scroll-reveal" id="faq">
          <div className="lp-container lp-faq-layout">
            <div className="lp-faq-intro">
              <SectionLabel>Good questions</SectionLabel>
              <h2>A few things you might be <span>wondering.</span></h2>
              <p>Still curious? Start your workspace and see how it feels.</p>
              <Link href="/support">Get in touch <ArrowRight size={14} /></Link>
            </div>
            <div className="lp-faq-list">
              {faqs.map(([question, answer]) => (
                <details className="lp-faq-item" key={question}>
                  <summary>{question}<ChevronDown size={17} /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-final-cta scroll-reveal">
          <div className="lp-final-glow" aria-hidden="true" />
          <div className="lp-container lp-final-content">
            <span className="lp-final-icon"><Leaf size={19} /></span>
            <SectionLabel>Your momentum starts here</SectionLabel>
            <h2>Make today feel a little <span>more yours.</span></h2>
            <p>A clearer day is closer than you think. Start with one next move.</p>
            <Button asChild={Link} href="/register" size="lg" className="lp-button-light">
              Get started for free <ArrowRight size={16} />
            </Button>
            <span className="lp-final-note"><Check size={13} /> Free to start <i /> Built for real life</span>
          </div>
        </section>
      </main>
      <footer className="lp-footer">
        <div className="lp-footer-landscape">
          <div className="lp-footer-landscape-inner">
            <div className="lp-footer-landscape-copy">
              <span className="lp-footer-kicker"><i /> THE MOMENTUM WAY</span>
              <h2>Small steps make<br /><em>beautiful distance.</em></h2>
            </div>
            <div className="lp-footer-route" aria-label="A path from focus to rhythm to growth">
              <svg className="lp-footer-route-art" viewBox="0 0 640 190" fill="none" aria-hidden="true">
                <path className="lp-footer-hill lp-footer-hill-back" d="M0 119C84 94 105 145 185 116C264 87 287 55 363 82C450 113 493 56 560 73C594 82 621 77 640 66V190H0V119Z" />
                <path className="lp-footer-hill lp-footer-hill-front" d="M0 145C73 125 105 164 180 143C254 122 292 98 363 122C436 147 479 104 548 115C591 122 620 111 640 102V190H0V145Z" />
                <path className="lp-footer-route-line" d="M24 161C100 156 92 116 171 130C235 141 245 161 316 144C386 127 382 93 455 103C524 113 535 137 617 104" />
                <circle className="lp-footer-route-stop" cx="105" cy="127" r="6" />
                <circle className="lp-footer-route-stop" cx="316" cy="144" r="6" />
                <circle className="lp-footer-route-stop" cx="518" cy="114" r="6" />
                <circle className="lp-footer-route-sun" cx="534" cy="48" r="19" />
                <path className="lp-footer-route-sun-halo" d="M534 18V11M534 85V78M564 48H571M497 48H504M555 27L560 22M508 74L513 69M555 69L560 74M508 22L513 27" />
              </svg>
              <div className="lp-footer-route-label lp-footer-route-label-one"><span>01</span> FOCUS</div>
              <div className="lp-footer-route-label lp-footer-route-label-two"><span>02</span> RHYTHM</div>
              <div className="lp-footer-route-label lp-footer-route-label-three"><span>03</span> GROWTH</div>
            </div>
          </div>
        </div>
        <div className="lp-container lp-footer-main">
          <div className="lp-footer-brand">
            <Link href="/" className="lp-footer-logo">
              <span className="lp-brand-mark"><Leaf size={16} /></span>
              <span>Momentum<small>MAKE ROOM TO GROW</small></span>
            </Link>
            <p>A calmer space for your<br />next meaningful move.</p>
            <Link href="/register" className="lp-footer-start">Find your momentum <ArrowRight size={14} /></Link>
          </div>
          <div className="lp-footer-links">
            <div>
              <span><i>01</i> EXPLORE</span>
              <a href="#features">Features</a>
              <a href="#how-it-works">How it works</a>
              <a href="#pricing">Pricing</a>
              <a href="#faq">Frequently asked questions</a>
            </div>
            <div>
              <span><i>02</i> YOUR SPACE</span>
              <Link href="/login">Log in</Link>
              <Link href="/register">Create an account</Link>
              <Link href="/support">Contact support</Link>
            </div>
          </div>
        </div>
        <div className="lp-container lp-footer-bottom">
          <span>© Momentum. Made for real life.</span>
          <span className="lp-footer-signoff">A little progress, every day <span className="lp-footer-star">✳</span></span>
          <a href="#top">BACK TO TOP <ArrowUp size={13} /></a>
        </div>
      </footer>
    </div>
  );
}
