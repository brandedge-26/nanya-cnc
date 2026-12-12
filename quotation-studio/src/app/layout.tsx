import type { Metadata, Viewport } from "next";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "NANYA CNC — Quotation Studio",
  description:
    "Configure your NANYA CNC machining center. Explore seven machines, tailor your accessories, and download your personalized quotation.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/assets/logo.png", type: "image/png" },
    ],
    apple: "/icons/192x192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "NANYA CNC",
  },
};

export const viewport: Viewport = {
  themeColor: "#101112",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <link rel="stylesheet" href="/fonts.css" />
        <link rel="stylesheet" href="/styles.css" />
        <link rel="stylesheet" href="/experience.css" />
        <link rel="stylesheet" href="/studio-next.css" />
        <link rel="stylesheet" href="/rotary-options.css" />
        <link rel="stylesheet" href="/theme-overrides.css" />
        <link rel="stylesheet" href="/pages.css" />
        <link rel="stylesheet" href="/onboarding.css" />
        <link rel="stylesheet" href="/access-gate.css" />

        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
