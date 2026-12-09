import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yashwardhan | Web dev + GenAI",
  description: "Portfolio of Yashwardhan: full-stack web and GenAI projects.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
