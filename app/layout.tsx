import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Jost } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "@/components/site-chrome";
import { PwaRegister } from "@/components/pwa-register";
import { Toaster } from "sonner";
import { getSettings } from "@/lib/site-data";
import { SITE_URL } from "@/lib/site-url";

// Jost is a Futura, like the tagline printed on the packs. One family for the whole site.
const jost = Jost({
  subsets: ["latin", "latin-ext"], // latin-ext carries the rupee sign
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#e6005c",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets env(safe-area-inset-*) work for the bottom tab bar
};

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: "Gold & Glow",
    appleWebApp: {
      capable: true,
      title: "Gold & Glow",
      statusBarStyle: "default",
    },
    formatDetection: { telephone: false },
    title: { default: s.seoTitle, template: "%s · Gold & Glow" },
    description: s.seoDescription,
    keywords: [
      "Gold & Glow",
      "cosmetics",
      "skincare",
      "face wash",
      "body lotion",
      "talc",
      "rose water",
      "herbal cosmetics",
    ],
    openGraph: {
      title: s.seoTitle,
      description: s.seoDescription,
      type: "website",
      siteName: "Gold & Glow",
      locale: "en_IN",
      images: [{ url: "/products/logo-wordmark.jpg", alt: "Gold & Glow" }],
    },
    twitter: {
      card: "summary_large_image",
      title: s.seoTitle,
      description: s.seoDescription,
    },
  };
}

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings();
  // Nonce from proxy.ts so this tiny inline script is allowed by the CSP in production.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="en"
      className={jost.variable}
      suppressHydrationWarning
    >
      <head>
        {/* Chrome fires "beforeinstallprompt" only once, often before React hydrates. Keep the
            event so the Install button / popup (components/install-app.tsx) can still use it. */}
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html:
              "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__ggInstall=e})",
          }}
        />
      </head>
      <body
        className="min-h-screen font-sans"
        suppressHydrationWarning
      >
        <SiteChrome settings={settings}>{children}</SiteChrome>
        <PwaRegister />
        <Toaster
          position="bottom-right"
          offset={{ bottom: "var(--gg-toast-bottom)" }}
          mobileOffset={{ bottom: "var(--gg-toast-bottom)" }}
          richColors
          toastOptions={{ style: { borderRadius: "14px" } }}
        />
      </body>
    </html>
  );
}
