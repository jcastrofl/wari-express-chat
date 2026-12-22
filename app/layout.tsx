import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Transportes Wari Express · Pasajes y encomiendas (demo)',
  description: 'Demo de un chat agéntico con Next.js, AI SDK, Mistral y Supabase. Empresa ficticia para el taller de agentes de IA.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
