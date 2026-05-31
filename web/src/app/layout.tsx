import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "EduSphere AI – Smart Student Management System",
  description: "Next-generation enterprise Student Information Management & Academic Analytics platform.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
