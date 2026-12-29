import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Noto_Sans_Bengali, Poppins } from "next/font/google";
import { SmoothScroll } from "@/components/shared/scroll/smooth-scroll";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

/** Only for the ৳ sign, which the other fonts do not include. */
const taka = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali"],
  weight: ["700"],
  preload: false,
});

export const metadata: Metadata = {
  title: "ADN Cloud — Reliable Cloud Hosting, VPS, Domains & SSL in Bangladesh",
  description:
    "Fast, secure and scalable cloud hosting, Cloud VPS, domain registration and SSL certificates from ADN DigiNet. Transparent BDT pricing with zero set-up fees.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      // Version 4 sets its light or dark class before React starts.
      suppressHydrationWarning
      className={`${poppins.variable} ${inter.variable} ${jetbrains.variable} ${taka.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SmoothScroll />
        <TooltipProvider delay={200}>{children}</TooltipProvider>
      </body>
    </html>
  );
}
