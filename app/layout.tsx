import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Glowboard 🌸",
  description: "Our fitness & wellness tracker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
