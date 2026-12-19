import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Microservices Demo",
  description: "Simple Next.js app talking to main, user, and jira services",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
