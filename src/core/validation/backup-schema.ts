import { z } from 'zod';

const companySchema = z
  .strictObject({
    id: z.string().min(1),
    name: z.string().min(1),
    taxId: z.string().optional(),
    taxRegime: z
      .enum([
        'nao_informado',
        'simples_nacional',
        'lucro_presumido',
        'lucro_real',
      ])
      .optional(),
    createdAt: z.string().min(1),
    updatedAt: z.string().min(1),
  })
  .describe('Empresa');

const calculationSchema = z.strictObject({
  id: z.string().min(1),
  companyId: z.string().min(1).optional(),
  type: z.string().min(1),
  referencePeriod: z.string().min(1),
  inputs: z.record(z.string(), z.json()),
  result: z.record(z.string(), z.json()),
  createdAt: z.string().min(1),
});

const simulationSchema = z.strictObject({
  id: z.string().min(1),
  companyId: z.string().min(1).optional(),
  name: z.string().min(1),
  scenario: z.record(z.string(), z.json()),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

const settingSchema = z.strictObject({
  key: z.string().min(1),
  value: z.json(),
  updatedAt: z.string().min(1),
});

function uniqueBy<T>(
  items: T[],
  keyOf: (item: T) => string,
  label: string,
  ctx: z.RefinementCtx,
) {
  const seen = new Set<string>();
  items.forEach((item, index) => {
    const key = keyOf(item);
    if (seen.has(key)) {
      ctx.addIssue({
        code: 'custom',
        path: [label, index],
        message: `Chave duplicada em ${label}: ${key}`,
      });
    }
    seen.add(key);
  });
}

const backupDataSchema = z
  .strictObject({
    companies: z.array(companySchema),
    calculations: z.array(calculationSchema),
    simulations: z.array(simulationSchema),
    settings: z.array(settingSchema),
  })
  .superRefine((data, ctx) => {
    uniqueBy(data.companies, (item) => item.id, 'companies', ctx);
    uniqueBy(data.calculations, (item) => item.id, 'calculations', ctx);
    uniqueBy(data.simulations, (item) => item.id, 'simulations', ctx);
    uniqueBy(data.settings, (item) => item.key, 'settings', ctx);

    const companyIds = new Set(data.companies.map((company) => company.id));
    data.calculations.forEach((item, index) => {
      if (item.companyId && !companyIds.has(item.companyId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['calculations', index, 'companyId'],
          message: `Empresa relacionada não encontrada: ${item.companyId}`,
        });
      }
    });
    data.simulations.forEach((item, index) => {
      if (item.companyId && !companyIds.has(item.companyId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['simulations', index, 'companyId'],
          message: `Empresa relacionada não encontrada: ${item.companyId}`,
        });
      }
    });
  });

export const backupDocumentSchema = z.strictObject({
  format: z.literal('tributolab-backup'),
  version: z.literal(1),
  exportedAt: z.iso.datetime(),
  data: backupDataSchema,
});

export type ValidBackupDocument = z.infer<typeof backupDocumentSchema>;
