import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@/modules/shared/theme-manager';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'TributoLab | Inteligência tributária',
    template: '%s | TributoLab',
  },
  description:
    'Plataforma open source para cálculos, simulações e análise tributária brasileira.',
  applicationName: 'TributoLab',
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" data-theme="claro" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
