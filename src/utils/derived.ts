import type { Tone } from '@/constants/theme';
import type { Asset, AssetFields, Expense, NotifToggles, Reminder } from '@/types';
import { daysUntil, formatINR, relativeLabel, toneForDays, todayISO } from './dates';

/** Reminder keys that belong to warranty and document expiries. */
export const WARRANTY_KEYS = ['war', 'amc', 'ins', 'puc'] as const;

export const WARRANTY_LABELS: Record<(typeof WARRANTY_KEYS)[number], string> = {
  war: 'Warranty expiry',
  amc: 'AMC renewal',
  ins: 'Insurance expiry',
  puc: 'PUC expiry',
};

export const isWarrantyKey = (key: string): boolean => (WARRANTY_KEYS as readonly string[]).includes(key);

export function assetSubtitle(a: Asset): string {
  const f = a.fields;
  if (a.type === 'card') return `${f.iss ?? ''} ••${f.l4 ?? ''}`;
  if (a.type === 'veh') return f.reg ?? 'Vehicle';
  if (a.type === 'fin') return `${f.kind === 'FD' ? 'Fixed deposit' : 'EMI'} · ${formatINR(f.amt)}`;
  return f.brand || 'Appliance';
}

export interface NotifItem {
  id: string;
  title: string;
  label: string;
  tone: Tone;
  sortDate: string;
  assetId?: string;
}

export function buildNotifItems(args: {
  rem: Reminder[];
  assets: Asset[];
  expenses: Expense[];
  lead: number;
  nt: NotifToggles;
}): NotifItem[] {
  const { rem, assets, expenses, lead, nt } = args;
  const items: NotifItem[] = [];
  if (nt.due) {
    for (const r of rem) {
      if (r.done || daysUntil(r.date) > lead) continue;
      items.push({ id: `r-${r.id}`, title: r.title, label: relativeLabel(r.date), tone: toneForDays(daysUntil(r.date)), sortDate: r.date, assetId: r.assetId });
    }
  }
  if (nt.war) {
    for (const a of assets) {
      for (const k of WARRANTY_KEYS) {
        const date = a.fields[k as keyof AssetFields] as string | undefined;
        if (!date) continue;
        const d = daysUntil(date);
        if (d <= 60 && d > lead) {
          items.push({ id: `w-${a.id}-${k}`, title: `${WARRANTY_LABELS[k]} · ${a.fields.name}`, label: relativeLabel(date), tone: toneForDays(d), sortDate: date, assetId: a.id });
        }
      }
    }
  }
  if (nt.pay) {
    for (const e of expenses) {
      if (daysUntil(e.date) < -3) continue;
      items.push({ id: `p-${e.id}`, title: `Recorded ${e.title} · ${formatINR(e.amount)}`, label: 'Payment', tone: 'ok', sortDate: e.date, assetId: e.assetId });
    }
  }
  return items.sort((a, b) => (a.sortDate < b.sortDate ? -1 : a.sortDate > b.sortDate ? 1 : 0));
}

export interface DocItem {
  id: string;
  assetId: string;
  label: string;
  assetName: string;
  date: string;
}

export function buildDocItems(assets: Asset[]): DocItem[] {
  const out: DocItem[] = [];
  for (const a of assets) {
    for (const k of WARRANTY_KEYS) {
      const date = a.fields[k as keyof AssetFields] as string | undefined;
      if (date) out.push({ id: `${a.id}-${k}`, assetId: a.id, label: WARRANTY_LABELS[k], assetName: a.fields.name, date });
    }
  }
  return out.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
}

export function docStatus(date: string): { label: string; tone: Tone } {
  const d = daysUntil(date);
  if (d < 0) return { label: 'Expired', tone: 'overdue' };
  if (d <= 60) return { label: 'Expiring', tone: 'soon' };
  return { label: 'Valid', tone: 'ok' };
}

export const isToday = (iso: string): boolean => iso === todayISO();
