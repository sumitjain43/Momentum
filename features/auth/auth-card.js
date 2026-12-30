import Link from "next/link";
import { Leaf } from "lucide-react";

export function AuthCard({ title, description, children, footer }) {
  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="About Momentum">
        <Link href="/" className="auth-story-brand">
          <span className="app-brand-mark"><Leaf size={17} /></span>
          Momentum
        </Link>
        <div className="auth-story-copy">
          <p>MAKE ROOM TO GROW</p>
          <h2>Make room for<br /><em>what matters.</em></h2>
          <span>A calm space for your tasks, habits, and goals to grow together.</span>
        </div>
        <div className="auth-story-landscape" aria-hidden="true">
          <span className="auth-story-sun" />
          <span className="auth-story-hill auth-story-hill-back" />
          <span className="auth-story-hill auth-story-hill-front" />
          <span className="auth-story-path" />
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <Link href="/" className="auth-card-brand">
            <span className="app-brand-mark"><Leaf size={15} /></span>
            Momentum
          </Link>
          <h1>{title}</h1>
          <p className="auth-card-description">{description}</p>
          <div className="auth-card-content">{children}</div>
          {footer ? <div className="auth-card-footer">{footer}</div> : null}
        </div>
      </section>
    </main>
  );
}
