import { ASSET_SCHEMA, AssetFields, AssetType } from '@/types';
import { isValidISO } from './dates';

export type Values = Record<string, string>;
export type Errors = Record<string, string>;

const NUMBER = /^\d+(\.\d+)?$/;
const REQUIRED = 'This field is required';
const BAD_NUMBER = 'Enter a valid number';
const BAD_DATE = 'Select a valid date';

/** Converts stored asset fields into the string values the form inputs hold. */
export function toValues(type: AssetType, fields?: AssetFields): Values {
  const v: Values = {};
  for (const def of ASSET_SCHEMA[type].fields) {
    const x = fields?.[def.key];
    v[def.key] = x === undefined ? (def.kind === 'select' ? def.options?.[0]?.value ?? '' : '') : String(x);
  }
  return v;
}

export function validateAsset(type: AssetType, v: Values): { errors: Errors; fields: AssetFields | null } {
  const errors: Errors = {};
  const out: Record<string, string | number> = {};
  for (const def of ASSET_SCHEMA[type].fields) {
    const raw = (v[def.key] ?? '').trim();
    if (!raw) {
      if (def.required) errors[def.key] = REQUIRED;
      continue;
    }
    if (def.kind === 'last4') {
      if (/^\d{4}$/.test(raw)) out[def.key] = raw;
      else errors[def.key] = 'Enter exactly 4 digits';
    } else if (def.kind === 'number') {
      if (!NUMBER.test(raw)) errors[def.key] = BAD_NUMBER;
      else if (def.key === 'int' && !/^\d+$/.test(raw)) errors[def.key] = 'Enter whole months';
      else out[def.key] = Number(raw);
    } else if (def.kind === 'date') {
      if (isValidISO(raw)) out[def.key] = raw;
      else errors[def.key] = BAD_DATE;
    } else {
      out[def.key] = raw;
    }
  }
  const failed = Object.keys(errors).length > 0;
  return { errors, fields: failed ? null : (out as unknown as AssetFields) };
}

export interface ReminderData {
  title: string;
  date: string;
  amount: number;
  assetId?: string;
}

export function validateReminder(v: Values): { errors: Errors; data: ReminderData | null } {
  const errors: Errors = {};
  const title = (v.title ?? '').trim();
  const date = (v.date ?? '').trim();
  const amountRaw = (v.amount ?? '').trim();
  if (!title) errors.title = REQUIRED;
  if (!date) errors.date = REQUIRED;
  else if (!isValidISO(date)) errors.date = BAD_DATE;
  if (amountRaw && !NUMBER.test(amountRaw)) errors.amount = BAD_NUMBER;
  if (Object.keys(errors).length) return { errors, data: null };
  return { errors, data: { title, date, amount: amountRaw ? Number(amountRaw) : 0, assetId: v.assetId || undefined } };
}

export function validateExpense(v: Values): {
  errors: Errors;
  data: { title: string; amount: number; date: string; category: string; assetId?: string } | null;
} {
  const errors: Errors = {};
  const title = (v.title ?? '').trim();
  const date = (v.date ?? '').trim();
  const amountRaw = (v.amount ?? '').trim();
  if (!title) errors.title = REQUIRED;
  if (!amountRaw) errors.amount = REQUIRED;
  else if (!NUMBER.test(amountRaw)) errors.amount = BAD_NUMBER;
  else if (Number(amountRaw) <= 0) errors.amount = 'Amount must be above 0';
  if (!date) errors.date = REQUIRED;
  else if (!isValidISO(date)) errors.date = BAD_DATE;
  if (Object.keys(errors).length) return { errors, data: null };
  return {
    errors,
    data: { title, amount: Number(amountRaw), date, category: v.category || 'Other', assetId: v.assetId || undefined },
  };
}
