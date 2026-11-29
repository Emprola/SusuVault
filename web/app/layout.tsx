import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SusuProvider } from "@/lib/susuvaultStore";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SusuVault — Save together, Grow together",
  description:
    "Smart-contract powered Ajo/Esusu/Susu savings circles on Stellar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#0B1120] text-white flex flex-col">
        <SusuProvider>{children}</SusuProvider>
      </body>
    </html>
  );
}
