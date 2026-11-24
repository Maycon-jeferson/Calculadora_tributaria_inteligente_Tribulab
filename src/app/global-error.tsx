'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          background: '#f7f8f6',
          color: '#0f172a',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <main
          style={{
            display: 'grid',
            minHeight: '100vh',
            placeItems: 'center',
            padding: 24,
          }}
        >
          <section style={{ maxWidth: 420, textAlign: 'center' }}>
            <h1>O TributoLab encontrou um erro</h1>
            <p>Recarregue esta página para continuar.</p>
            <button
              onClick={retry}
              style={{ cursor: 'pointer', padding: '10px 16px' }}
            >
              Tentar novamente
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
