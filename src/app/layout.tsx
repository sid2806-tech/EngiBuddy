import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

export const metadata: Metadata = {
  title: "EngiBuddy — Your Engineering Study Buddy",
  description:
    "All-in-one SPPU engineering learning platform: syllabus, notes, PYQs, AI study assistant, skill courses, certificates, internship hub, and SGPA calculators.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
