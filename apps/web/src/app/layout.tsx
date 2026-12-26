import "@checkpoint-chess/ui/globals.css";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

// Next.js: metadata exported here becomes the <title> and <meta> tags.
export const metadata: Metadata = {
  title: "Checkpoint Chess",
  description: "Practice chess with an AI that can move the pieces.",
};

// Next.js: the layout wraps every page, like a shared shell around your routes.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
