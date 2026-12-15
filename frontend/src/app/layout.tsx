import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geist = Geist({ variable: '--font-geist', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Tableau de tâches',
  description: "Suivi des tâches de l'équipe, de « À faire » à « Terminé ».",
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="fr" className={`${geist.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
