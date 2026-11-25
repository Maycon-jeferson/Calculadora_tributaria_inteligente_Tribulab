'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  Calculator,
  ChartNoAxesCombined,
  LoaderCircle,
  Pencil,
} from 'lucide-react';
import type {
  Calculation,
  Company,
  Simulation,
  TaxRegime,
} from '@/core/domain/records';
import { formatCnpj } from '@/core/validation/cnpj';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';

const regimeLabels: Record<TaxRegime, string> = {
  nao_informado: 'Não informado',
  simples_nacional: 'Simples Nacional',
  lucro_presumido: 'Lucro Presumido',
  lucro_real: 'Lucro Real',
};

export function CompanyProfile({ companyId }: { companyId: string }) {
  const [company, setCompany] = useState<Company | null>(null);
  const [calculations, setCalculations] = useState<Calculation[]>([]);
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      await Promise.resolve();
      try {
        const repositories =
          await import('@/infrastructure/database/indexeddb/repositories');
        const [record, linkedCalculations, linkedSimulations] =
          await Promise.all([
            new repositories.IndexedDbCompanyRepository().get(companyId),
            new repositories.IndexedDbCalculationRepository().listByCompanyId(
              companyId,
            ),
            new repositories.IndexedDbSimulationRepository().listByCompanyId(
              companyId,
            ),
          ]);
        if (!active) return;
        setCompany(record ?? null);
        setCalculations(linkedCalculations);
        setSimulations(linkedSimulations);
      } catch {
        if (active) setError('Não foi possível carregar este cadastro local.');
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [companyId]);

  if (loading)
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={16} className="animate-spin" />
        Carregando cadastro…
      </p>
    );
  if (error)
    return (
      <p
        role="alert"
        className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800"
      >
        {error}
      </p>
    );
  if (!company)
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Empresa não encontrada neste dispositivo.
      </p>
    );

  return (
    <div className="space-y-6">
      <Link
        href="/empresas"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft size={16} />
        Voltar para empresas
      </Link>
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
              <Building2 size={20} />
            </span>
            <div>
              <CardTitle className="text-xl">{company.name}</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                Perfil da empresa neste dispositivo
              </p>
            </div>
          </div>
          <Link
            href={`/empresas/${encodeURIComponent(company.id)}/editar`}
            className={buttonVariants({ size: 'sm' })}
          >
            <Pencil size={15} />
            Editar
          </Link>
        </CardHeader>
        <CardContent className="grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-slate-500">CNPJ</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {company.taxId ? formatCnpj(company.taxId) : 'Não informado'}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Regime tributário
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {regimeLabels[company.taxRegime ?? 'nao_informado']}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Cadastrada em</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {new Date(company.createdAt).toLocaleDateString('pt-BR')}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Atualizada em</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {new Date(company.updatedAt).toLocaleDateString('pt-BR')}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center gap-3">
            <Calculator size={18} className="text-slate-500" />
            <div>
              <CardTitle className="text-base">Cálculos relacionados</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                {calculations.length} registro(s) vinculado(s)
              </p>
            </div>
          </CardHeader>
          <CardContent>
            {calculations.length ? (
              <ul className="divide-y divide-slate-100">
                {calculations.map((item) => (
                  <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium">{item.type}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Período {item.referencePeriod}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">
                Nenhum cálculo vinculado.
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center gap-3">
            <ChartNoAxesCombined size={18} className="text-slate-500" />
            <div>
              <CardTitle className="text-base">
                Simulações relacionadas
              </CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                {simulations.length} registro(s) vinculado(s)
              </p>
            </div>
          </CardHeader>
          <CardContent>
            {simulations.length ? (
              <ul className="divide-y divide-slate-100">
                {simulations.map((item) => (
                  <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Atualizada em{' '}
                      {new Date(item.updatedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">
                Nenhuma simulação vinculada.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
