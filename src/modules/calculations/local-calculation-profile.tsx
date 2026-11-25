'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, Calculator, LoaderCircle } from 'lucide-react';
import type { Calculation, Company } from '@/core/domain/records';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function LocalCalculationProfile({
  calculationId,
}: {
  calculationId: string;
}) {
  const [calculation, setCalculation] = useState<Calculation | null>(null);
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
          await new repositories.IndexedDbCalculationRepository().get(
            calculationId,
          );
        if (!active) return;
        setCalculation(record ?? null);
        if (record?.companyId) {
          setCompany(
            (await new repositories.IndexedDbCompanyRepository().get(
              record.companyId,
            )) ?? null,
          );
        }
      } catch {
        if (active) setError('Não foi possível carregar este cálculo local.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [calculationId]);

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={16} className="animate-spin" />
        Carregando cálculo…
      </p>
    );
  }
  if (error) {
    return <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{error}</p>;
  }
  if (!calculation) {
    return <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">Cálculo não encontrado neste dispositivo.</p>;
  }

  return (
    <div className="space-y-5">
      <Link href="/calculadora" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950">
        <ArrowLeft size={16} /> Voltar para cálculos
      </Link>
      <Card>
        <CardHeader className="flex-row items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Calculator size={20} />
          </span>
          <div>
            <CardTitle className="text-xl">{calculation.type}</CardTitle>
            <p className="mt-1 text-xs font-mono text-slate-400">{calculation.id}</p>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-500">Período de referência</p>
            <p className="mt-1 text-sm font-semibold">{calculation.referencePeriod}</p>
          </div>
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
            <p className="text-xs font-medium text-slate-500">Criado em</p>
            <p className="mt-1 text-sm">{new Date(calculation.createdAt).toLocaleDateString('pt-BR')}</p>
          </div>
        </CardContent>
      </Card>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
        <p className="text-sm font-semibold text-amber-900">Em breve</p>
        <p className="mt-1 text-sm leading-6 text-amber-800">
          Os motores e regras de cálculo tributário ainda não estão disponíveis nesta versão.
        </p>
        {/* TODO: implementar edição e histórico completo de cálculos. */}
      </div>
    </div>
  );
}
