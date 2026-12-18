import type { Metadata } from "next";
import { Wix_Madefor_Display, Wix_Madefor_Text } from "next/font/google";
import "./globals.css";

const wixDisplay = Wix_Madefor_Display({
  variable: "--font-wix-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const wixText = Wix_Madefor_Text({
  variable: "--font-wix-text",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Aksara — Pembukuan usaha kecil",
  description:
    "Aksara membantu usaha perdagangan, pertanian, dan perorangan mencatat transaksi dan membaca laporan keuangan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${wixDisplay.variable} ${wixText.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
