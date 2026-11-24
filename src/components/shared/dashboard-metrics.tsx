'use client';

import { useEffect, useState } from 'react';
import { Building2, Calculator, ChartNoAxesCombined } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface Metrics {
  companies: number;
  calculations: number;
  simulations: number;
}

export function DashboardMetrics() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      await Promise.resolve();
      try {
        const { db } =
          await import('@/infrastructure/database/indexeddb/database');
        const [companies, calculations, simulations] = await Promise.all([
          db.companies.count(),
          db.calculations.count(),
          db.simulations.count(),
        ]);
        if (active) setMetrics({ companies, calculations, simulations });
      } catch {
        if (active) setUnavailable(true);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const items = [
    { key: 'companies', label: 'Empresas', icon: Building2 },
    { key: 'calculations', label: 'Cálculos salvos', icon: Calculator },
    { key: 'simulations', label: 'Simulações', icon: ChartNoAxesCombined },
  ] as const;

  return (
    <section
      aria-label="Resumo dos seus dados"
      className="grid gap-3 sm:grid-cols-3"
    >
      {items.map(({ key, label, icon: Icon }) => (
        <Card key={key}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p
                className="mt-1 text-2xl font-semibold text-slate-950 tabular-nums"
                aria-live="polite"
              >
                {unavailable ? '—' : metrics ? metrics[key] : '…'}
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-slate-50 text-slate-600">
              <Icon size={19} strokeWidth={1.8} />
            </span>
          </CardContent>
        </Card>
      ))}
    </section>
  );
}
