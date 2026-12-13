import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "CARI·IIP | Context-Aware Internal Information Portal",
  description:
    "Interactive Demo Fase 1: Real Context-Aware Hybrid Vector Search (Qdrant Cloud Inference + BM25 + RRF) tanpa LLM dengan Dynamic Scope dan Zero-Secret Policy.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#FFFFFF] text-[#292A2E] antialiased">
        {children}
      </body>
    </html>
  );
}
