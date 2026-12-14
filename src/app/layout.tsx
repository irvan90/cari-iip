import type { Metadata, Viewport } from "next";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

const APP_DESCRIPTION =
  "Portal pengetahuan internal enterprise dengan Hybrid Vector Search (Qdrant + BM25 RRF), Chat RAG kontekstual, dan kontrol akses hierarki 6 level (Company hingga Team).";

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  title: "CARI by IIP | Enterprise Knowledge & Search Portal",
  description: APP_DESCRIPTION,
  openGraph: {
    title: "CARI by IIP | Enterprise Knowledge & Search Portal",
    description: APP_DESCRIPTION,
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-[#FFFFFF] text-[#18181B] antialiased">
        {children}
      </body>
    </html>
  );
}
