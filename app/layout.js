import "@/styles/globals.css";
import { AppProviders } from "@/components/providers";
import { PwaRegister } from "@/components/pwa-register";

/* global URL */
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(baseUrl),
  title: "Momentum | Build Better Habits. Achieve Bigger Goals.",
  description:
    "A calm productivity workspace to connect your tasks, habits, and goals and build steady progress.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg"
  },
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
    description: "A calm workspace for tasks, habits, goals, and steady daily progress."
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
        <AppProviders><PwaRegister />{children}</AppProviders>
      </body>
    </html>
  );
}
