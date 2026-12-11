import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LONON LIGHT | Enter the World of Light",
  description: "Lonon Light & Light Lab — Гоёлын гэрэл, архитектурын гэрэл, нарны гэрэл, унтраалга ба розетка.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
