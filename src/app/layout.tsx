import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "./globals.css";
import { GarageProvider } from "@/components/GarageProvider";
import { Navbar } from "@/components/Navbar";
import { SavedGarageDrawer } from "@/components/SavedGarageDrawer";
import { Footer } from "@/components/Footer";
import { WheelPreloader } from "@/components/WireWheelLoader";
import { CompareDock } from "@/components/CompareDock";

export const metadata: Metadata = {
  title: "Driveline — Private Collector Showroom & Bespoke Touring",
  description:
    "Curated hybrid luxury platform uniting museum-grade classic motorcar acquisitions and bespoke grand touring rentals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark">
      <body className="paper-grain min-h-screen flex flex-col bg-canvas text-ink antialiased">
        <GarageProvider>
          <WheelPreloader />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <SavedGarageDrawer />
          <CompareDock />
        </GarageProvider>
      </body>
    </html>
  );
}
