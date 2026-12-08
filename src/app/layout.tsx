import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import AppShell from "@/components/AppShell";
import { siteUrl } from "@/lib/siteUrl";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const viewport = {
  themeColor: "#0c0c14",
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "StepScene — See JavaScript Run, Line by Line",
  description:
    "Learn how JavaScript really works behind the scenes. Interactive, step-by-step visualizations of the Event Loop, Execution Context, Hoisting, Closures, Promises and 14 more core concepts — built for beginners and senior engineers alike.",
  keywords: [
    "JavaScript visualization",
    "Event Loop in JavaScript",
    "Execution Context",
    "Hoisting",
    "Closures",
    "Promises",
    "JavaScript internals",
    "learn JavaScript",
    "JavaScript for beginners",
  ],
  authors: [{ name: "StepScene" }],
  alternates: { canonical: "/" },
  openGraph: {
    title: "StepScene — See JavaScript Run, Line by Line",
    description:
      "Interactive step-by-step visualizations of 19 core JavaScript concepts. Watch the call stack, queues and memory work in real time.",
    siteName: "StepScene",
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "StepScene — See JavaScript Run, Line by Line",
    description:
      "Interactive step-by-step visualizations of 19 core JavaScript concepts.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${grotesk.variable} ${jetbrains.variable} antialiased bg-background text-foreground`}
      >
        {/* Apply stored theme before first paint — no flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('stepscene-theme')||'dark';var c=document.documentElement.classList;if(t==='light'){c.add('light');c.remove('dark');}else{c.add('dark');c.remove('light');}}catch(e){}})();`,
          }}
        />
        <AppShell>{children}</AppShell>
        <Toaster />
      </body>
    </html>
  );
}
