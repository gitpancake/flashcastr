import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Toaster } from "react-hot-toast";
import "~/app/globals.css";
import { Providers } from "~/app/providers";
import { Footer } from "~/components/atom/Footer";
import { Header } from "~/components/atom/Header";

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_FRAME_NAME || "Flashcastr",
  description: process.env.NEXT_PUBLIC_FRAME_DESCRIPTION || "Broadcast your Space Invader flashes.",
  openGraph: {
    title: process.env.NEXT_PUBLIC_FRAME_NAME || "Flashcastr",
    description: process.env.NEXT_PUBLIC_FRAME_DESCRIPTION || "Broadcast your Space Invader flashes.",
    url: process.env.NEXT_PUBLIC_URL || "https://flashcastr.app",
    siteName: "Flashcastr",
    images: [
      {
        url: (process.env.NEXT_PUBLIC_URL || "https://flashcastr.app") + "/frame-embed.png",
        width: 1320,
        height: 881,
        alt: "Flashcastr - Space Invaders Flash Feed",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: process.env.NEXT_PUBLIC_FRAME_NAME || "Flashcastr",
    description: process.env.NEXT_PUBLIC_FRAME_DESCRIPTION || "Broadcast your Space Invader flashes.",
    images: [(process.env.NEXT_PUBLIC_URL || "https://flashcastr.app") + "/frame-embed.png"],
    creator: "@flashcastr",
    site: "@flashcastr",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#000000",
  viewportFit: "cover",
};

const TOAST_OPTIONS = {
  style: {
    background: "hsl(var(--surface))",
    color: "hsl(var(--foreground))",
    borderRadius: "0px",
    border: "1px solid hsl(var(--foreground))",
    fontFamily: "inherit",
    padding: "8px",
  },
  success: { iconTheme: { primary: "hsl(var(--foreground))", secondary: "hsl(var(--background))" } },
  error: {
    style: { border: "1px solid hsl(var(--danger))", color: "hsl(var(--danger))" },
    iconTheme: { primary: "hsl(var(--danger))", secondary: "hsl(var(--background))" },
  },
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/visitor.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
      </head>

      <body>
        <Providers>
          <Header />
          {children}
          {modal}
          <Footer />
          <Toaster toastOptions={TOAST_OPTIONS} />
        </Providers>
        <SpeedInsights />
      </body>
    </html>
  );
}
