import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Company story | FileSure",
  description: "A one-minute, source-aware story of a company's filings and financials.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
