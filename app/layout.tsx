import type { Metadata, Viewport } from "next";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "CHRONO-DARWIN — Temporal Swarm Evolution",
  description:
    "A tactical evolution roguelike. Rewind a dying biosphere, splice traits across forty million years, and ship a species that survives your own edits.",
  applicationName: "CHRONO-DARWIN",
  keywords: ["CHRONO-DARWIN", "evolution roguelike", "tactical simulation", "genetic algorithm game", "playtest"],
  openGraph: {
    title: "CHRONO-DARWIN — Every extinction is a variable.",
    description:
      "Rewind a dying biosphere, splice traits across forty million years, and ship a species that survives your own edits.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080B10",
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
