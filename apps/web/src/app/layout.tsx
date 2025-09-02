import React from 'react';
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth-provider";
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Skilly - Générateur de Projets IA",
  description: "Développez vos compétences avec des projets personnalisés générés par l'intelligence artificielle. De débutant à expert, créez des projets adaptés à votre niveau.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
