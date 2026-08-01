import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Football Magazine Generator - World Cup Scores",
  description: "Create early 2000s style magazine covers for football events. View live FIFA World Cup scores."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
