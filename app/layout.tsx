import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERToc Learning Portal",
  description: "A place to explore Church publications and learning programmes.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
