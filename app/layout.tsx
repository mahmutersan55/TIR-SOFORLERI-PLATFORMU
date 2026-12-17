import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yoldaş | Şoförlerin yol arkadaşı",
  description:
    "Türkiye genelindeki tır ve ağır vasıta sürücüleri için topluluk ve yol üzerindeki işletme rehberi.",
  applicationName: "Yoldaş"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}