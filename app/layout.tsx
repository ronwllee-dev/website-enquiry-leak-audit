import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Website Enquiry Leak Audit",
  description:
    "Score your website on enquiry conversion, find your top 3 leaks, and get a fix for each — in 2 minutes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        {children}
      </body>
    </html>
  );
}
