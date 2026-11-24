'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Building2, LoaderCircle, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Company } from '@/core/domain/records';

export function CompanyWorkspace() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [name, setName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCompanies = useCallback(async () => {
    try {
      const { IndexedDbCompanyRepository } =
        await import('@/infrastructure/database/indexeddb/repositories');
      const records = await new IndexedDbCompanyRepository().list();
      setCompanies(
        records.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
      );
      setError('');
    } catch {
      setError(
        'Não foi possível acessar o armazenamento local neste navegador.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function initialize() {
      await Promise.resolve();
      if (active) await loadCompanies();
    }
    void initialize();
    return () => {
      active = false;
    };
  }, [loadCompanies]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedTaxId = taxId.trim();
    if (!normalizedName) {
      setError('Informe o nome da empresa.');
      return;
    }

    setSaving(true);
    setError('');
    const now = new Date().toISOString();
    try {
      const { IndexedDbCompanyRepository } =
        await import('@/infrastructure/database/indexeddb/repositories');
      await new IndexedDbCompanyRepository().put({
        id: crypto.randomUUID(),
        name: normalizedName,
        ...(normalizedTaxId ? { taxId: normalizedTaxId } : {}),
        createdAt: now,
        updatedAt: now,
      });
      setName('');
      setTaxId('');
      await loadCompanies();
    } catch {
      setError(
        'Não foi possível salvar. Confira se o armazenamento está disponível.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const company = companies.find((record) => record.id === id);
    if (!company || !window.confirm(`Remover a empresa “${company.name}”?`))
      return;
    try {
      const { IndexedDbCompanyRepository } =
        await import('@/infrastructure/database/indexeddb/repositories');
      await new IndexedDbCompanyRepository().delete(id);
      await loadCompanies();
    } catch {
      setError('Não foi possível remover este registro.');
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.85fr)]">
      <Card>
        <CardHeader>
          <span className="mb-2 flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
            <Building2 size={19} />
          </span>
          <CardTitle className="text-lg">Cadastrar empresa</CardTitle>
          <CardDescription>
            O registro é salvo neste navegador e fica disponível quando você
            voltar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="company-name" className="text-sm font-medium">
                Nome da empresa <span className="text-rose-700">*</span>
              </label>
              <input
                id="company-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={160}
                required
                autoComplete="organization"
                placeholder="Ex.: Empresa Exemplo Ltda."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm transition outline-none placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="company-tax-id" className="text-sm font-medium">
                CNPJ <span className="text-slate-400">(opcional)</span>
              </label>
              <input
                id="company-tax-id"
                value={taxId}
                onChange={(event) => setTaxId(event.target.value)}
                maxLength={18}
                autoComplete="off"
                inputMode="numeric"
                placeholder="00.000.000/0000-00"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm transition outline-none placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-rose-700">
                {error}
              </p>
            )}
            <Button type="submit" disabled={saving}>
              {saving ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Plus size={16} />
              )}
              {saving ? 'Salvando…' : 'Salvar empresa'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Empresas salvas</CardTitle>
          <CardDescription>
            {companies.length === 1
              ? '1 empresa neste dispositivo'
              : `${companies.length} empresas neste dispositivo`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-slate-500">
              <LoaderCircle size={16} className="animate-spin" />
              Lendo armazenamento local…
            </div>
          ) : companies.length === 0 ? (
            <p className="rounded-xl bg-slate-50 px-4 py-5 text-sm leading-6 text-slate-500">
              Ainda não há empresas cadastradas. O primeiro registro aparecerá
              aqui após ser salvo.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left text-sm">
                <thead className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  <tr>
                    <th scope="col" className="pr-3 pb-3">
                      Empresa
                    </th>
                    <th scope="col" className="pr-3 pb-3">
                      CNPJ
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
                        {company.taxId || '—'}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => void handleDelete(company.id)}
                          aria-label={`Remover ${company.name}`}
                          className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:outline-none"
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
