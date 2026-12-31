import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Header from "@/components/shared/layout/header";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "Cineentry: film times and seat booking",
  description:
    "See what is showing, pick your seats and keep your tickets in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <Header />
        <main className="min-h-[calc(100svh-4rem)]">{children}</main>

        <Toaster richColors theme="dark" />
      </body>
    </html>
  );
}
