import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";
import styles from "./layout.module.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TEJ Platform - Gestion des Factures",
  description: "Plateforme intégrée pour l'export TEJ et la numérisation des factures fournisseurs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={inter.className}>
        <div className={styles.appContainer}>
          <AppSidebar />
          <div className={styles.mainContent}>
            <AppHeader />
            <main className={styles.pageContent}>
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
