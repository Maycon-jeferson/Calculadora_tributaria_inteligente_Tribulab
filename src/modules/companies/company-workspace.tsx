'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Eye,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Company, TaxRegime } from '@/core/domain/records';
import { formatCnpj } from '@/core/validation/cnpj';

const regimeLabels: Record<TaxRegime, string> = {
  nao_informado: 'Não informado',
  simples_nacional: 'Simples Nacional',
  lucro_presumido: 'Lucro Presumido',
  lucro_real: 'Lucro Real',
};

const inputClassName =
  'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15';

export function CompanyWorkspace() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCompanies = useCallback(async (search = '') => {
    try {
      const { IndexedDbCompanyRepository } =
        await import('@/infrastructure/database/indexeddb/repositories');
      const repository = new IndexedDbCompanyRepository();
      const records = search
        ? await repository.search(search)
        : await repository.list();
      setCompanies(
        records.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      );
      setError('');
    } catch {
      setError('Não foi possível acessar os dados locais neste navegador.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      await Promise.resolve();
      if (active) await loadCompanies('');
    })();
    return () => {
      active = false;
    };
  }, [loadCompanies]);

  async function handleDelete(company: Company) {
    try {
      const {
        IndexedDbCalculationRepository,
        IndexedDbCompanyRepository,
        IndexedDbSimulationRepository,
      } = await import('@/infrastructure/database/indexeddb/repositories');
      const calculations =
        await new IndexedDbCalculationRepository().listByCompanyId(company.id);
      const simulations =
        await new IndexedDbSimulationRepository().listByCompanyId(company.id);
      const hasRelations = calculations.length + simulations.length > 0;
      const message = hasRelations
        ? `Remover “${company.name}”? ${calculations.length} cálculo(s) e ${simulations.length} simulação(ões) serão preservados, mas ficarão sem empresa vinculada.`
        : `Remover “${company.name}”?`;
      if (!window.confirm(message)) return;
      await new IndexedDbCompanyRepository().delete(company.id);
      await loadCompanies(query);
    } catch {
      setError('Não foi possível remover este registro.');
    }
  }

  function handleSearch(value: string) {
    setQuery(value);
    setLoading(true);
    void loadCompanies(value);
  }

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={16} className="animate-spin" />
        Carregando dados locais…
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
        {error}
      </p>
    );
  }

  if (companies.length === 0 && !query) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <CardHeader className="items-center pt-8">
          <span className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
            <Building2 size={22} />
          </span>
          <CardTitle className="text-xl">Cadastre sua primeira empresa</CardTitle>
          <CardDescription className="max-w-md">
            Adicione os dados da empresa para organizá-la nos cálculos e
            simulações deste dispositivo.
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-8">
          <Link href="/empresas/nova" className={buttonVariants()}>
            <Plus size={16} />
            Cadastrar empresa
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <CardTitle className="text-lg">Empresas cadastradas</CardTitle>
            <CardDescription className="mt-1">
              {query
                ? `${companies.length} resultado(s) na pesquisa`
                : `${companies.length} resultado(s)`}
            </CardDescription>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
            />
            <label htmlFor="company-search" className="sr-only">
              Pesquisar por nome ou CNPJ
            </label>
            <input
              id="company-search"
              value={query}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Pesquisar empresas"
              className={`${inputClassName} pl-9`}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {companies.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-4 py-6 text-sm leading-6 text-slate-500">
            Nenhuma empresa corresponde à pesquisa.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th scope="col" className="pr-3 pb-3">Empresa</th>
                  <th scope="col" className="pr-3 pb-3">CNPJ</th>
                  <th scope="col" className="pr-3 pb-3">Regime</th>
                  <th scope="col" className="pb-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((company) => (
                  <tr key={company.id}>
                    <td className="py-3 pr-3 font-medium text-slate-900">
                      <Link
                        href={`/empresas/${encodeURIComponent(company.id)}`}
                        className="hover:text-emerald-800"
                      >
                        {company.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      {company.taxId ? formatCnpj(company.taxId) : '—'}
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      {regimeLabels[company.taxRegime ?? 'nao_informado']}
                    </td>
                    <td className="py-2 text-right whitespace-nowrap">
                      <Link
                        href={`/empresas/${encodeURIComponent(company.id)}`}
                        aria-label={`Ver detalhes de ${company.name}`}
                        className="mr-1 inline-flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Eye size={16} />
                      </Link>
                      <Link
                        href={`/empresas/${encodeURIComponent(company.id)}/editar`}
                        aria-label={`Editar ${company.name}`}
                        className="mr-1 inline-flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(company)}
                        aria-label={`Remover ${company.name}`}
                        className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="mt-5 border-t border-slate-100 pt-5">
          <Link href="/empresas/nova" className={buttonVariants()}>
            <Plus size={16} />
            Adicionar empresa
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
