import "@/styles/globals.css";
import { AppProviders } from "@/components/providers";

/* global URL */
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(baseUrl),
  title: "Momentum | Build Better Habits. Achieve Bigger Goals.",
  description:
    "Momentum is an AI-powered life companion that helps users plan smarter, stay consistent, and achieve goals one day at a time.",
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: "Momentum | Build Better Habits. Achieve Bigger Goals.",
    description: "Plan tasks, habits, goals, and routines from one calm productivity workspace.",
    url: "/",
    siteName: "Momentum",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "Momentum | Build Better Habits. Achieve Bigger Goals.",
    description: "A premium productivity workspace for tasks, habits, goals, and daily momentum."
  }
};

export default function RootLayout({ children }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Momentum",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    url: baseUrl,
    description: metadata.description
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased" suppressHydrationWarning>
        <script
          id="momentum-structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
