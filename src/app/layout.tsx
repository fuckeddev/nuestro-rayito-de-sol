import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito, Pacifico } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-pacifico",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nuestro Rayito de Sol — Revelación de Género",
  description:
    "Acompáñanos en este momento tan especial para descubrir si nuestro Rayito de Sol será niño o niña.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FEF8DA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fredoka.variable} ${nunito.variable} ${pacifico.variable}`}
    >
      <body className="font-sans bg-sun-50 text-cocoa-900 antialiased selection:bg-sun-200 selection:text-cocoa-900">
        {children}
      </body>
    </html>
  );
}
