import type { Metadata } from "next";
import { Fraunces, Work_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "Open Doors — Immobilier au Cameroun",
  description: "Trouvez ou publiez un logement vérifié à Douala, Kribi et Edéa.",
  icons: {
    icon: "/images/accueil/icone-opendoor-avec-back.png",
    shortcut: "/images/accueil/icone-opendoor-avec-back.png",
    apple: "/images/accueil/icone-opendoor-avec-back.png",
  },
};

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600"],
});

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-corps",
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-donnees",
  weight: ["400", "500"],
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${workSans.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}