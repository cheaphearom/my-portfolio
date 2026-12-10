import type { Metadata } from "next";
import { Anton, Great_Vibes, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Body text.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Tall condensed display face for the big headings.
const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// Handwritten accent ("Hello, I'm", signature).
const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const description =
  "PHEAROM is a backend developer building APIs, mobile app integrations, POS systems and web applications.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "PHEAROM | Backend developer",
    template: "%s | PHEAROM",
  },
  description,
  openGraph: {
    title: "PHEAROM | Backend developer",
    description,
    type: "website",
    siteName: "PHEAROM.DEV",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${anton.variable} ${greatVibes.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
