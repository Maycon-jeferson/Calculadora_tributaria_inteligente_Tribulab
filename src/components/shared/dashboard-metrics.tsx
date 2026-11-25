'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Building2,
  Calculator,
  ChartNoAxesCombined,
  ChevronDown,
  LoaderCircle,
  ArrowRight,
} from 'lucide-react';
import type { Calculation, Company, Simulation } from '@/core/domain/records';

interface DashboardData {
  companies: Company[];
  calculations: Calculation[];
  simulations: Simulation[];
}

function formatDate(value?: string) {
  if (!value) return 'Sem atividade';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('pt-BR');
}

function byNewest<T extends { createdAt?: string; updatedAt?: string }>(
  records: T[],
) {
  return [...records].sort((a, b) =>
    (b.updatedAt ?? b.createdAt ?? '').localeCompare(
      a.updatedAt ?? a.createdAt ?? '',
    ),
  );
}

export function DashboardMetrics() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    companies: true,
  });

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const repositories =
          await import('@/infrastructure/database/indexeddb/repositories');
        const [companies, calculations, simulations] = await Promise.all([
          new repositories.IndexedDbCompanyRepository().list(),
          new repositories.IndexedDbCalculationRepository().list(),
          new repositories.IndexedDbSimulationRepository().list(),
        ]);
        if (active) setData({ companies, calculations, simulations });
      } catch {
        if (active) setUnavailable(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (!data && !unavailable) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={16} className="animate-spin" />
        Carregando visão geral…
      </p>
    );
  }

  if (unavailable) {
    return (
      <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
        Não foi possível carregar os dados locais.
      </p>
    );
  }

  const companies = byNewest(data?.companies ?? []);
  const calculations = byNewest(data?.calculations ?? []);
  const simulations = byNewest(data?.simulations ?? []);
  const sections = [
    {
      key: 'companies',
      title: 'Empresas',
      count: companies.length,
      icon: Building2,
      href: '/empresas',
      lastLabel: companies[0]?.name ?? 'Nenhuma empresa',
      lastDate: formatDate(companies[0]?.updatedAt ?? companies[0]?.createdAt),
      recent: companies.slice(0, 4),
    },
    {
      key: 'calculations',
      title: 'Cálculos',
      count: calculations.length,
      icon: Calculator,
      href: '/calculadora',
      lastLabel: calculations[0]?.type ?? 'Nenhum cálculo',
      lastDate: formatDate(calculations[0]?.createdAt),
      recent: calculations.slice(0, 4),
    },
    {
      key: 'simulations',
      title: 'Simulações',
      count: simulations.length,
      icon: ChartNoAxesCombined,
      href: '/simulador',
      lastLabel: simulations[0]?.name ?? 'Nenhuma simulação',
      lastDate: formatDate(simulations[0]?.updatedAt),
      recent: simulations.slice(0, 4),
    },
  ] as const;

  function toggle(key: string) {
    setExpanded((current) => ({ ...current, [key]: !current[key] }));
  }

  return (
    <section aria-label="Resumo operacional" className="space-y-3">
      {sections.map(({ key, title, count, icon: Icon, href, lastLabel, lastDate, recent }) => {
        const isExpanded = Boolean(expanded[key]);
        return (
          <section
            key={key}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <button
              type="button"
              onClick={() => toggle(key)}
              aria-expanded={isExpanded}
              className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Icon size={19} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="font-semibold text-slate-950">{title}</span>
                  <span className="text-sm text-slate-500">{count} registro(s)</span>
                </span>
                <span className="mt-1 block truncate text-sm text-slate-600">
                  Último: <strong>{lastLabel}</strong>
                  <span className="ml-2 text-slate-400">· {lastDate}</span>
                </span>
              </span>
              <ChevronDown
                size={18}
                className={`text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              />
            </button>
            {isExpanded && (
              <div className="border-t border-slate-100 px-5 py-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    Registros recentes
                  </p>
                  <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-950">
                    Ver todos <ArrowRight size={14} />
                  </Link>
                </div>
                {recent.length ? (
                  <ul className="divide-y divide-slate-100">
                    {recent.map((item) => {
                      const record = item as Company | Calculation | Simulation;
                      const label =
                        'name' in record
                          ? record.name
                          : ('type' in record ? record.type : 'Registro');
                      const detailHref =
                        key === 'companies'
                          ? `/empresas/${encodeURIComponent(record.id)}`
                          : key === 'calculations'
                            ? `/calculadora/${encodeURIComponent(record.id)}`
                            : `/simulador/${encodeURIComponent(record.id)}`;
                      return (
                        <li key={record.id}>
                          <Link
                            href={detailHref}
                            className="flex items-center justify-between gap-3 py-2.5 text-sm font-medium text-slate-800 hover:text-emerald-800"
                          >
                            <span className="truncate">{label}</span>
                            <span className="shrink-0 text-xs font-normal text-slate-400">
                              {formatDate(
                                'updatedAt' in record
                                  ? record.updatedAt
                                  : 'createdAt' in record
                                    ? record.createdAt
                                    : undefined,
                              )}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="py-2 text-sm text-slate-500">
                    Nenhum registro recente.
                  </p>
                )}
              </div>
            )}
          </section>
        );
      })}
    </section>
  );
}
