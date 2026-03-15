import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "pkgscan - npm Package Analyzer",
  description:
    "Paste your package.json and get a visual dashboard analyzing each dependency.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
