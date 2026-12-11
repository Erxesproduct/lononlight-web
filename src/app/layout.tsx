import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store-context";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { QuickViewModal } from "@/components/QuickViewModal";
import { ToastNotice } from "@/components/ToastNotice";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LONON LIGHT | Enter the World of Light",
  description:
    "Гэрэл орон зайг өөрчилнө. Харин зөв гэрэл мэдрэмжийг бүтээнэ — Light Lab гоёлын гэрэл, Lonon архитектурын гэрэлтүүлэг, нарны гэрэл, унтраалга ба розетка.",
  openGraph: {
    title: "LONON LIGHT — Enter the World of Light",
    description:
      "Гоёлын гэрэл (Light Lab), архитектурын соронзон ба нүдэн гэрэл, нарны гэрэл, унтраалга розетка. Шинэ зуун айл, 174-р хаалга.",
    locale: "mn_MN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn" className={`${manrope.variable} ${cormorant.variable}`}>
      <body>
        <StoreProvider>
          <Header />
          <main style={{ minHeight: "74vh" }}>{children}</main>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <QuickViewModal />
          <ToastNotice />
        </StoreProvider>
      </body>
    </html>
  );
}
