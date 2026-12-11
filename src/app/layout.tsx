import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "CRM Elcio", template: "%s | CRM Elcio" },
  description: "CRM de landing pages e artes para social media.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#e4e6ea",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={schibsted.variable}>
      <body>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              fontFamily: "var(--font-sans)",
              borderRadius: "4px",
              border: "1px solid var(--hairline)",
              color: "var(--ink)",
            },
          }}
        />
      </body>
    </html>
  );
}
