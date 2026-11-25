'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Calculation, Setting, Simulation } from '@/core/domain/records';
import { Card, CardContent } from '@/components/ui/card';

type PanelKind = 'calculations' | 'simulations' | 'history' | 'settings';

interface PanelData {
  calculations: Calculation[];
  simulations: Simulation[];
  settings: Setting[];
}

const emptyData: PanelData = {
  calculations: [],
  simulations: [],
  settings: [],
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('pt-BR');
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card>
      <CardContent className="px-5 py-10 text-center sm:px-8">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

function TableFrame({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full min-w-[620px] border-collapse text-left text-sm">
        {children}
      </table>
    </div>
  );
}

export function LocalRecordPanel({ kind }: { kind: PanelKind }) {
  const [data, setData] = useState<PanelData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      await Promise.resolve();
      try {
        const repositories =
          await import('@/infrastructure/database/indexeddb/repositories');
        const result: PanelData = { ...emptyData };
        if (kind === 'calculations' || kind === 'history') {
          result.calculations =
            await new repositories.IndexedDbCalculationRepository().list();
        }
        if (kind === 'simulations' || kind === 'history') {
          result.simulations =
            await new repositories.IndexedDbSimulationRepository().list();
        }
        if (kind === 'settings') {
          result.settings =
            await new repositories.IndexedDbSettingsRepository().list();
        }
        if (active) setData(result);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [kind]);

  if (loading) {
    return <p className="text-sm text-slate-500">Carregando dados locais…</p>;
  }
  if (error) {
    return (
      <p
        role="alert"
        className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800"
      >
        Não foi possível ler os dados deste dispositivo.
      </p>
    );
  }

  if (kind === 'calculations') {
    if (!data.calculations.length) {
      return (
        <EmptyState
          title="Nenhum cálculo salvo"
          description="Os cálculos persistidos neste dispositivo aparecerão aqui. O motor tributário ainda não está habilitado, então esta tela não apresenta resultados estimados."
        />
      );
    }
    return (
      <TableFrame>
        <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <tr>
            <th scope="col" className="px-4 py-3">
              Tipo
            </th>
            <th scope="col" className="px-4 py-3">
              Período de referência
            </th>
            <th scope="col" className="px-4 py-3">
              Empresa vinculada
            </th>
            <th scope="col" className="px-4 py-3">
              Criado em
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.calculations.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-3 font-medium text-slate-900">
                <Link
                  href={`/calculadora/${encodeURIComponent(item.id)}`}
                  className="hover:text-emerald-800"
                >
                  {item.type}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-600">
                {item.referencePeriod}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {item.companyId ?? 'Sem vínculo'}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {formatDate(item.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    );
  }

  if (kind === 'simulations') {
    if (!data.simulations.length) {
      return (
        <EmptyState
          title="Nenhuma simulação salva"
          description="Quando houver simulações armazenadas neste dispositivo, elas serão listadas aqui. Nenhum cenário demonstrativo é apresentado como se fosse dado real."
        />
      );
    }
    return (
      <TableFrame>
        <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <tr>
            <th scope="col" className="px-4 py-3">
              Nome
            </th>
            <th scope="col" className="px-4 py-3">
              Empresa vinculada
            </th>
            <th scope="col" className="px-4 py-3">
              Atualizado em
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.simulations.map((item: Simulation) => (
            <tr key={item.id}>
              <td className="px-4 py-3 font-medium text-slate-900">
                <Link
                  href={`/simulador/${encodeURIComponent(item.id)}`}
                  className="hover:text-emerald-800"
                >
                  {item.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-600">
                {item.companyId ?? 'Sem vínculo'}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {formatDate(item.updatedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    );
  }

  if (kind === 'settings') {
    if (!data.settings.length) {
      return (
        <EmptyState
          title="Nenhuma preferência personalizada"
          description="As preferências salvas localmente aparecerão aqui. O produto mantém o idioma em português brasileiro, moeda em reais e formato de data brasileiro."
        />
      );
    }
    return (
      <TableFrame>
        <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <tr>
            <th scope="col" className="px-4 py-3">
              Preferência
            </th>
            <th scope="col" className="px-4 py-3">
              Valor
            </th>
            <th scope="col" className="px-4 py-3">
              Atualizada em
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.settings.map((item) => (
            <tr key={item.key}>
              <td className="px-4 py-3 font-medium text-slate-900">
                {item.key}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {JSON.stringify(item.value)}
              </td>
              <td className="px-4 py-3 text-slate-600">
                {formatDate(item.updatedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </TableFrame>
    );
  }

  const history = [
    ...data.calculations.map((item) => ({
      id: item.id,
      group: 'Cálculo',
      label: item.type,
      date: item.createdAt,
    })),
    ...data.simulations.map((item) => ({
      id: item.id,
      group: 'Simulação',
      label: item.name,
      date: item.updatedAt,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  if (!history.length) {
    return (
      <EmptyState
        title="Seu histórico está vazio"
        description="Cálculos e simulações salvos neste dispositivo aparecerão nesta lista."
      />
    );
  }
  return (
    <TableFrame>
      <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
        <tr>
          <th scope="col" className="px-4 py-3">
            Atividade
          </th>
          <th scope="col" className="px-4 py-3">
            Descrição
          </th>
          <th scope="col" className="px-4 py-3">
            Data
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {history.map((item) => (
          <tr key={`${item.group}-${item.id}`}>
            <td className="px-4 py-3 text-slate-600">{item.group}</td>
            <td className="px-4 py-3 font-medium text-slate-900">
              {item.label}
            </td>
            <td className="px-4 py-3 text-slate-600">
              {formatDate(item.date)}
            </td>
          </tr>
        ))}
      </tbody>
    </TableFrame>
  );
}
