'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, ChartNoAxesCombined, LoaderCircle } from 'lucide-react';
import type { Company, Simulation } from '@/core/domain/records';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function LocalSimulationProfile({ simulationId }: { simulationId: string }) {
  const [simulation, setSimulation] = useState<Simulation | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const repositories =
          await import('@/infrastructure/database/indexeddb/repositories');
        const record =
          await new repositories.IndexedDbSimulationRepository().get(
            simulationId,
          );
        if (!active) return;
        setSimulation(record ?? null);
        if (record?.companyId) {
          setCompany(
            (await new repositories.IndexedDbCompanyRepository().get(
              record.companyId,
            )) ?? null,
          );
        }
      } catch {
        if (active) setError('Não foi possível carregar esta simulação local.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [simulationId]);

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={16} className="animate-spin" />
        Carregando simulação…
      </p>
    );
  }
  if (error) {
    return <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{error}</p>;
  }
  if (!simulation) {
    return <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">Simulação não encontrada neste dispositivo.</p>;
  }

  return (
    <div className="space-y-5">
      <Link href="/simulador" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950">
        <ArrowLeft size={16} /> Voltar para simulações
      </Link>
      <Card>
        <CardHeader className="flex-row items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <ChartNoAxesCombined size={20} />
          </span>
          <div>
            <CardTitle className="text-xl">{simulation.name}</CardTitle>
            <p className="mt-1 text-xs font-mono text-slate-400">{simulation.id}</p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Empresa vinculada</p>
            {company ? (
              <Link href={`/empresas/${encodeURIComponent(company.id)}`} className="mt-1 block text-sm font-semibold text-emerald-800 hover:text-emerald-950">
                {company.name}
              </Link>
            ) : (
              <p className="mt-1 text-sm">Sem vínculo</p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Criada em</p>
            <p className="mt-1 text-sm">{new Date(simulation.createdAt).toLocaleDateString('pt-BR')}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Atualizada em</p>
            <p className="mt-1 text-sm">{new Date(simulation.updatedAt).toLocaleDateString('pt-BR')}</p>
          </div>
        </CardContent>
      </Card>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <p className="text-sm font-semibold text-amber-900">Em breve</p>
        <p className="mt-1 text-sm leading-6 text-amber-800">
          Cenários, comparações e projeções ainda não estão disponíveis nesta versão.
        </p>
        {/* TODO: implementar edição e motor completo de simulações. */}
      </div>
    </div>
  );
}
