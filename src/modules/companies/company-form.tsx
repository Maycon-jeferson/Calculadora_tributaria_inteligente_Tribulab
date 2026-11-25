'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, LoaderCircle, Plus, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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

export function CompanyForm({
  companyId,
}: {
  companyId?: string;
}) {
  const [original, setOriginal] = useState<Company | null>(null);
  const [name, setName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [taxRegime, setTaxRegime] = useState<TaxRegime>('nao_informado');
  const [loading, setLoading] = useState(Boolean(companyId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    if (!companyId) {
      return;
    }
    void (async () => {
      try {
        const { IndexedDbCompanyRepository } =
          await import('@/infrastructure/database/indexeddb/repositories');
        const company = await new IndexedDbCompanyRepository().get(companyId);
        if (!active) return;
        if (!company) {
          setError('Empresa não encontrada neste dispositivo.');
          return;
        }
        setOriginal(company);
        setName(company.name);
        setTaxId(company.taxId ? formatCnpj(company.taxId) : '');
        setTaxRegime(company.taxRegime ?? 'nao_informado');
      } catch {
        if (active) setError('Não foi possível carregar este cadastro local.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [companyId]);

  function resetChanges() {
    if (!original) {
      setName('');
      setTaxId('');
      setTaxRegime('nao_informado');
      return;
    }
    setName(original.name);
    setTaxId(original.taxId ? formatCnpj(original.taxId) : '');
    setTaxRegime(original.taxRegime ?? 'nao_informado');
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
      setError('O CNPJ informado é inválido.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const { IndexedDbCompanyRepository } =
        await import('@/infrastructure/database/indexeddb/repositories');
      const now = new Date().toISOString();
      const record: Company = {
        id: original?.id ?? crypto.randomUUID(),
        name: normalizedName,
        ...(normalizedTaxId ? { taxId: normalizedTaxId } : {}),
        taxRegime,
        createdAt: original?.createdAt ?? now,
        updatedAt: now,
      };
      await new IndexedDbCompanyRepository().put(record);
      setOriginal(record);
      setName(record.name);
      setTaxId(record.taxId ? formatCnpj(record.taxId) : '');
      setTaxRegime(record.taxRegime ?? 'nao_informado');
      setSuccess('Alterações salvas.');
    } catch {
      setError('Não foi possível salvar a empresa.');
    } finally {
      setSaving(false);
    }
  }

  const nameChanged = original ? name !== original.name : Boolean(name);
  const taxIdChanged = original
    ? normalizeCnpj(taxId) !== (original.taxId ?? '')
    : Boolean(normalizeCnpj(taxId));
  const regimeChanged = original
    ? taxRegime !== (original.taxRegime ?? 'nao_informado')
    : taxRegime !== 'nao_informado';

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={16} className="animate-spin" />
        Carregando cadastro…
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href={original ? `/empresas/${encodeURIComponent(original.id)}` : '/empresas'}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft size={16} />
        {original ? 'Voltar aos detalhes' : 'Voltar para empresas'}
      </Link>
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle className="text-xl">
            {original ? 'Editar empresa' : 'Cadastrar empresa'}
          </CardTitle>
          <CardDescription>
            {original
              ? 'Os valores originais permanecem destacados até serem alterados e confirmados.'
              : 'Informe os dados da nova empresa.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="company-name" className="text-sm font-medium">
                Razão social ou nome
                {original && <span className="ml-2 font-bold">{original.name}</span>}
                {nameChanged && <span className="ml-1 text-rose-700" aria-label="Campo alterado">*</span>}
              </label>
              <input
                id="company-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={160}
                required
                autoComplete="organization"
                className={inputClassName}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="company-tax-id" className="text-sm font-medium">
                CNPJ
                {original && (
                  <span className="ml-2 font-bold">
                    {original.taxId ? formatCnpj(original.taxId) : 'Não informado'}
                  </span>
                )}
                {taxIdChanged && <span className="ml-1 text-rose-700" aria-label="Campo alterado">*</span>}
              </label>
              <input
                id="company-tax-id"
                value={taxId}
                onChange={(event) => setTaxId(formatCnpj(event.target.value))}
                maxLength={18}
                placeholder="00.000.000/0000-00"
                className={`${inputClassName} uppercase`}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="company-tax-regime" className="text-sm font-medium">
                Regime tributário
                {original && (
                  <span className="ml-2 font-bold">
                    {regimeLabels[original.taxRegime ?? 'nao_informado']}
                  </span>
                )}
                {regimeChanged && <span className="ml-1 text-rose-700" aria-label="Campo alterado">*</span>}
              </label>
              <select
                id="company-tax-regime"
                value={taxRegime}
                onChange={(event) => setTaxRegime(event.target.value as TaxRegime)}
                className={inputClassName}
              >
                {Object.entries(regimeLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
            {success && <p role="status" className="text-sm text-emerald-800">{success}</p>}
            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-5">
              <Button type="submit" disabled={saving}>
                {saving ? <LoaderCircle size={16} className="animate-spin" /> : original ? <Save size={16} /> : <Plus size={16} />}
                {saving ? 'Salvando…' : original ? 'Salvar alterações' : 'Salvar empresa'}
              </Button>
              {original ? (
                <Button type="button" variant="secondary" onClick={resetChanges}>
                  <X size={16} /> Cancelar
                </Button>
              ) : (
                <Link href="/empresas" className={buttonVariants({ variant: 'secondary' })}>
                  <X size={16} /> Cancelar
                </Link>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
