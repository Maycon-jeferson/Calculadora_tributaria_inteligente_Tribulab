'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ErrorPage({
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
    <main className="flex min-h-screen items-center justify-center bg-[#f7f8f6] px-5">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <AlertTriangle size={22} />
        </span>
        <h1 className="mt-5 text-xl font-semibold tracking-tight">
          Algo não saiu como esperado
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Ocorreu um erro ao carregar esta área. Tente novamente.
        </p>
        <Button className="mt-6" onClick={retry}>
          <RefreshCw size={15} /> Tentar novamente
        </Button>
      </section>
    </main>
  );
}
