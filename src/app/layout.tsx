import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { SITE } from "@/data/portfolio";
import { CursorSpotlight } from "@/components/CursorSpotlight";
import "./globals.css";

// Cross-platform fallback for Consolas; the font stack itself lives in globals.css.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    locale: "en_US",
    images: [SITE.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: [SITE.ogImage],
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.name,
  jobTitle: SITE.jobTitle,
  url: SITE.url,
  email: `mailto:${SITE.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: SITE.locality,
    addressCountry: SITE.countryCode,
  },
  alumniOf: { "@type": "CollegeOrUniversity", name: SITE.university },
  sameAs: SITE.sameAs,
};

// Runs during HTML parsing, before first paint:
// - html[data-js] gates every JS-enhanced style in globals.css, so the page stays fully
//   readable when scripts never run;
// - a theme saved by ThemeToggle (localStorage "theme") is applied here, so there is no
//   flash of the dark default. Dark stays the default when nothing is stored.
const PRE_PAINT_SCRIPT = `(function(){var d=document.documentElement;d.setAttribute("data-js","");try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")d.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the pre-paint script adds attributes React did not render.
    <html lang="en" data-theme="dark" className={jetbrainsMono.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      </head>
      <body className="font-mono antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <div className="layer-tide" aria-hidden="true" />
        <div className="layer-grid" aria-hidden="true" />
        <div className="layer-grain" aria-hidden="true" />
        <CursorSpotlight />
        {children}
      </body>
    </html>
  );
}
