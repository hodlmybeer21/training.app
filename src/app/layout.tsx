import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TrainField AI: Voice roleplay practice for sales and team conversations",
    template: "%s · TrainField AI",
  },
  description: "Rehearse tough conversations out loud with an AI buyer, client or employee, then get a scored debrief. Built for beer distribution reps, now for real estate, insurance, retail and managers. Free demo, no account needed.",
  metadataBase: new URL("https://training.goodbotai.tech"),
  alternates: { canonical: "./" },
  applicationName: "TrainField AI",
  openGraph: {
    type: "website",
    siteName: "TrainField AI",
    title: "TrainField AI: Train before you pitch",
    description: "Voice roleplay practice for beer distribution, real estate, insurance, retail and manager conversations. Talk it out with an AI character, then get a scored debrief. Free demo, no account needed.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "TrainField AI: Train before you pitch",
    description: "Voice roleplay practice for beer distribution, real estate, insurance, retail and manager conversations. Talk it out, then get a scored debrief.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1A1208",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;700&display=swap" rel="stylesheet" />
        {/* Agentic Resource Discovery. The ARD manifest tells AI agents and
            registries what this site offers and how to call it. The same
            signal is sent as a `Link: rel="ard"` response header. */}
        <link rel="ard" href="https://training.goodbotai.tech/.well-known/ard.json" type="application/json" />
        {/* A plain-text description of the service for AI models to read. */}
        <link rel="llms-txt" href="https://training.goodbotai.tech/llms.txt" type="text/plain" />
      </head>
      <body className="h-full" style={{ background: 'var(--dark)', color: 'var(--cream)' }}>{children}</body>
    </html>
  );
}
