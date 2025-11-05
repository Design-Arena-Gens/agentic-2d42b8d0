import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Skybound Realms",
  description: "Open world web adventure with physics combat"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
