import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yashwardhan D | Gen AI Engineer",
  description: "Portfolio of Yashwardhan D, Gen AI Engineer: agentic AI, LLM apps and full-stack web projects.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
