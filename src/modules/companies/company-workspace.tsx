'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Building2,
  Eye,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Company, TaxRegime } from '@/core/domain/records';
import { formatCnpj, isValidCnpj, normalizeCnpj } from '@/core/validation/cnpj';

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
  const [name, setName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [taxRegime, setTaxRegime] = useState<TaxRegime>('nao_informado');
  const [editing, setEditing] = useState<Company | null>(null);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCompanies = useCallback(
    async (search = query) => {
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
    },
    [query],
  );

  useEffect(() => {
    let active = true;
    async function initialize() {
      await Promise.resolve();
      if (active) await loadCompanies('');
    }
    void initialize();
    return () => {
      active = false;
    };
  }, [loadCompanies]);

  function clearForm() {
    setName('');
    setTaxId('');
    setTaxRegime('nao_informado');
    setEditing(null);
  }

  function startEditing(company: Company) {
    setEditing(company);
    setName(company.name);
    setTaxId(company.taxId ? formatCnpj(company.taxId) : '');
    setTaxRegime(company.taxRegime ?? 'nao_informado');
    setError('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedTaxId = normalizeCnpj(taxId);
    if (!normalizedName) {
      setError('Informe o nome da empresa.');
      return;
    }
    if (normalizedTaxId && !isValidCnpj(normalizedTaxId)) {
      setError(
        'O CNPJ informado é inválido. Confira os 14 caracteres e os dígitos verificadores.',
      );
      return;
    }

    setSaving(true);
    setError('');
    const now = new Date().toISOString();
    try {
      const { IndexedDbCompanyRepository } =
        await import('@/infrastructure/database/indexeddb/repositories');
      const repository = new IndexedDbCompanyRepository();
      const record: Company = {
        id: editing?.id ?? crypto.randomUUID(),
        name: normalizedName,
        ...(normalizedTaxId ? { taxId: normalizedTaxId } : {}),
        taxRegime,
        createdAt: editing?.createdAt ?? now,
        updatedAt: now,
      };
      await repository.put(record);
      clearForm();
      setQuery('');
      await loadCompanies('');
    } catch {
      setError(
        'Não foi possível salvar a empresa. Confira se o armazenamento está disponível.',
      );
    } finally {
      setSaving(false);
    }
  }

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
      if (editing?.id === company.id) clearForm();
      await loadCompanies();
    } catch {
      setError('Não foi possível remover este registro.');
    }
  }

  function handleSearch(value: string) {
    setQuery(value);
    setLoading(true);
    void loadCompanies(value);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(300px,0.7fr)_minmax(0,1.3fr)]">
      <Card className="h-fit">
        <CardHeader>
          <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
            <Building2 size={19} />
          </span>
          <CardTitle className="text-lg">
            {editing ? 'Editar empresa' : 'Cadastrar empresa'}
          </CardTitle>
          <CardDescription>
            Perfil e identificação tributária salvos neste dispositivo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="company-name" className="text-sm font-medium">
                Razão social ou nome <span className="text-rose-700">*</span>
              </label>
              <input
                id="company-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={160}
                required
                autoComplete="organization"
                placeholder="Nome da empresa"
                className={inputClassName}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="company-tax-id" className="text-sm font-medium">
                CNPJ <span className="text-slate-400">(opcional)</span>
              </label>
              <input
                id="company-tax-id"
                value={taxId}
                onChange={(event) => setTaxId(formatCnpj(event.target.value))}
                maxLength={18}
                autoComplete="off"
                inputMode="text"
                spellCheck={false}
                placeholder="00.000.000/0000-00 ou alfanumérico"
                className={`${inputClassName} uppercase`}
                aria-describedby="cnpj-help"
              />
              <p id="cnpj-help" className="text-xs leading-5 text-slate-500">
                Aceita CNPJ numérico e alfanumérico com dígitos verificadores
                válidos.
              </p>
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="company-tax-regime"
                className="text-sm font-medium"
              >
                Regime tributário
              </label>
              <select
                id="company-tax-regime"
                value={taxRegime}
                onChange={(event) =>
                  setTaxRegime(event.target.value as TaxRegime)
                }
                className={inputClassName}
              >
                {Object.entries(regimeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            {error && (
              <p role="alert" className="text-sm text-rose-700">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : editing ? (
                  <Pencil size={16} />
                ) : (
                  <Plus size={16} />
                )}
                {saving
                  ? 'Salvando…'
                  : editing
                    ? 'Salvar alterações'
                    : 'Salvar empresa'}
              </Button>
              {editing && (
                <Button type="button" variant="secondary" onClick={clearForm}>
                  <X size={16} /> Cancelar
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <CardTitle className="text-lg">Empresas</CardTitle>
              <CardDescription className="mt-1">
                {companies.length === 1
                  ? '1 resultado'
                  : `${companies.length} resultados`}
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
          {loading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
              <LoaderCircle size={16} className="animate-spin" />
              Carregando dados locais…
            </div>
          ) : companies.length === 0 ? (
            <p className="rounded-xl bg-slate-50 px-4 py-6 text-sm leading-6 text-slate-500">
              {query
                ? 'Nenhuma empresa corresponde à pesquisa.'
                : 'Ainda não há empresas cadastradas neste dispositivo.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th scope="col" className="pr-3 pb-3">
                      Empresa
                    </th>
                    <th scope="col" className="pr-3 pb-3">
                      CNPJ
                    </th>
                    <th scope="col" className="pr-3 pb-3">
                      Regime
                    </th>
                    <th scope="col" className="pb-3 text-right">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {companies.map((company) => (
                    <tr key={company.id}>
                      <td className="py-3 pr-3 font-medium text-slate-900">
                        {company.name}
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
                          className="mr-1 inline-flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        >
                          <Eye size={16} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEditing(company)}
                          aria-label={`Editar ${company.name}`}
                          className="mr-1 inline-flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:outline-none"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(company)}
                          aria-label={`Remover ${company.name}`}
                          className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:outline-none"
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
        </CardContent>
      </Card>
    </div>
  );
}
