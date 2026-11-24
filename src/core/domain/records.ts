export type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export interface Company {
  id: string;
  name: string;
  taxId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Calculation {
  id: string;
  companyId?: string;
  type: string;
  referencePeriod: string;
  inputs: Record<string, JsonValue>;
  result: Record<string, JsonValue>;
  createdAt: string;
}

export interface Simulation {
  id: string;
  companyId?: string;
  name: string;
  scenario: Record<string, JsonValue>;
  createdAt: string;
  updatedAt: string;
}

export interface Setting {
  key: string;
  value: JsonValue;
  updatedAt: string;
}
