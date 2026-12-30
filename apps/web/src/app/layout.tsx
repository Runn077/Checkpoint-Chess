import "@checkpoint-chess/ui/globals.css";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { BoardScreen } from "@/lib/board-screen";
import { KeepMounted } from "@/lib/keep-mounted";
import { BOARD_PATH } from "@/lib/paths";

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

// Next.js: metadata exported here becomes the <title> and <meta> tags.
export const metadata: Metadata = {
  title: "Checkpoint Chess",
  description: "Play against Stockfish, learn openings and review your games.",
};

// Next.js: the layout wraps every page, like a shared shell around your routes.
// Moving to another page replaces only the children. The board is in the layout
// so that the game's screen and the chat survive a visit to another page.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="bg-background font-sans text-foreground antialiased">
        <KeepMounted path={BOARD_PATH}>
          <BoardScreen />
        </KeepMounted>
        {children}
      </body>
    </html>
  );
}
