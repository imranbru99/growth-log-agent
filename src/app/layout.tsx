import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import Script from "next/script";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

const sans = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-outfit",
  display: "swap",
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Height Book";
  const description =
    "Height Book is a household notebook for a child's height in centimeters and weight in kilograms. Each later entry shows what was gained or lost since the previous one. Share the book with a clinician. It does not calculate percentiles or diagnose growth disorders.";
  try {
    const brand = await publicBrand();
    company = brand.companyName;
  } catch {
    company = "Height Book";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · A household height notebook`, template: `%s · ${company}` },
    description,
    applicationName: company,
    openGraph: { type: "website", siteName: company, title: company, description },
    twitter: { card: "summary", title: company, description },
  };
}

const themeBoot = `(function(){try{var k="heightbook-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t="light";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} data-theme="light" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
