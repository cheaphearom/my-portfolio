import type { Metadata } from "next";
import { Anton, Great_Vibes, Inter, JetBrains_Mono } from "next/font/google";
import { getProfile } from "./lib/content";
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

// Runs before the page paints. When visitors may switch, a saved choice wins
// over the site default; when they may not, the switch is hidden and the
// default stays. The admin area always keeps its own switch.
function themeScript(allowSwitch: boolean) {
  return `(function(){var d=document.documentElement;var admin=location.pathname.indexOf("/admin")===0;if(!${allowSwitch}&&!admin){d.setAttribute("data-theme-locked","");return}try{var t=localStorage.getItem("theme");if(t==="light")d.dataset.theme="light";else if(t==="dark")delete d.dataset.theme}catch(e){}})()`;
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { themeMode, allowThemeSwitch } = await getProfile();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${anton.variable} ${greatVibes.variable} ${jetbrains.variable} h-full antialiased`}
      data-theme={themeMode === "light" ? "light" : undefined}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript(allowThemeSwitch) }} />
      </head>
      <body suppressHydrationWarning className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
