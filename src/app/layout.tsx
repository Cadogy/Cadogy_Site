import "@/styles/globals.css"

import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { GeistMono } from "geist/font/mono"

import { env } from "@/env"
import { siteConfig } from "@/config/site"
import { themeColors } from "@/config/theme-colors"
import { TITLE_TEMPLATE } from "@/lib/seo/page-metadata"
import { cn } from "@/lib/utils"

export const viewport: Viewport = {
  themeColor: themeColors.canvas,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
}

const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-inter",
})

const defaultTitle = `${siteConfig.name} · ${siteConfig.tagline}`

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: defaultTitle, template: TITLE_TEMPLATE },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: siteConfig.founders.map((founder) => ({ name: founder.name })),
  creator: siteConfig.name,
  publisher: siteConfig.name,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: defaultTitle,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: siteConfig.description,
  },
  icons: { icon: "/favicon.ico", apple: "/favicon.ico" },
  verification: env.GOOGLE_SITE_VERIFICATION
    ? { google: env.GOOGLE_SITE_VERIFICATION }
    : undefined,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={cn(inter.variable, GeistMono.variable)}
    >
      <body className="min-h-dvh bg-background font-sans">{children}</body>
    </html>
  )
}
