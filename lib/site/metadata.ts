import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site/url"

/** Title, description and icons for every page. Change these for your own site. */
export const siteMetadata: Metadata = {
  title: "Aksara - Khmer Text Editor",
  description:
    "A Khmer text editor with automatic word breaking, spell checking, grammar checking and voice input.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_BETTER_AUTH_URL || SITE_URL),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
}
