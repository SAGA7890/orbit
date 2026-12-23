import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  ASSET_SCHEMA,
  Activity,
  Asset,
  AssetFields,
  AssetType,
  Category,
  Expense,
  LeadDays,
  NotifToggles,
  Reminder,
  SnoozeDays,
} from '../types';
import { addDays, addMonths, currentMonthKey, daysUntil, maxISO, monthKey, todayISO } from '../utils/dates';

/** The single AsyncStorage key that holds all ORBIT data. */
export const STORAGE_KEY = 'orbit1';

export const uid = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// ---------- Reminder generation and sync ----------

const reminderAmount = (key: string, f: AssetFields): number => {
  if (key === 'due') return f.amt ?? 0;
  if (key === 'feed') return f.fee ?? 0;
  return 0;
};

/** One reminder for every date field on the asset that defines a reminderTitle. */
const buildReminders = (asset: Asset): Reminder[] =>
  ASSET_SCHEMA[asset.type].fields.flatMap((def) => {
    const date = asset.fields[def.key] as string | undefined;
    if (!def.reminderTitle || !date) return [];
    return [
      {
        id: uid(),
        assetId: asset.id,
        key: def.key,
        title: `${def.reminderTitle} · ${asset.fields.name}`,
        date,
        amount: reminderAmount(def.key, asset.fields),
        done: false,
      },
    ];
  });

/** Creates, updates or removes the asset's open reminders so they match its fields. */
const syncReminders = (asset: Asset, rem: Reminder[]): Reminder[] => {
  let next = rem;
  for (const def of ASSET_SCHEMA[asset.type].fields) {
    if (!def.reminderTitle) continue;
    const date = asset.fields[def.key] as string | undefined;
    const existing = next.find((r) => r.assetId === asset.id && r.key === def.key && !r.done);
    const title = `${def.reminderTitle} · ${asset.fields.name}`;
    const amount = reminderAmount(def.key, asset.fields);
    if (date && existing) {
      next = next.map((r) => (r.id === existing.id ? { ...r, date, title, amount } : r));
    } else if (date) {
      next = [...next, { id: uid(), assetId: asset.id, key: def.key, title, date, amount, done: false }];
    } else if (existing) {
      next = next.filter((r) => r.id !== existing.id);
    }
  }
  return next;
};

const makeActivity = (text: string, assetId?: string): Activity => ({
  id: uid(),
  text,
  assetId,
  at: new Date().toISOString(),
});

// ---------- Seed data (identical to orbit.html) ----------

export interface SeedData {
  name: string;
  lead: LeadDays;
  nt: NotifToggles;
  assets: Asset[];
  rem: Reminder[];
  expenses: Expense[];
  act: Activity[];
}

export const buildSeed = (): SeedData => {
  const assets: Asset[] = [
    { id: uid(), type: 'app', fields: { name: 'Daikin 1.5T Split AC', brand: 'FTKF50 · Bedroom', svc: addDays(9), int: 6, war: addDays(210), amc: addDays(120) } },
    { id: uid(), type: 'app', fields: { name: 'Kent Grand RO Purifier', brand: 'Kitchen', svc: addDays(14), int: 4, war: addDays(60), flt: addDays(26) } },
    { id: uid(), type: 'app', fields: { name: 'LG Front-load Washer', brand: '8 kg · Utility', svc: addDays(45), int: 12, war: addDays(300) } },
    { id: uid(), type: 'veh', fields: { name: 'Hyundai Creta', reg: 'TN 31 AK 4821', odo: 42180, svc: addDays(21), ins: addDays(5), puc: addDays(33) } },
    { id: uid(), type: 'veh', fields: { name: 'Honda Activa 6G', reg: 'TN 31 BF 2207', odo: 18640, svc: addDays(-3), ins: addDays(140), puc: addDays(80) } },
    { id: uid(), type: 'card', fields: { name: 'HDFC Regalia', iss: 'HDFC Bank', l4: '0917', due: addDays(8), amt: 12640, fee: 2500, feed: addDays(96) } },
    { id: uid(), type: 'card', fields: { name: 'SBI SimplyCLICK', iss: 'SBI Card', l4: '3366', due: addDays(16), amt: 4120, fee: 499, feed: addDays(200) } },
    { id: uid(), type: 'fin', fields: { name: 'Home loan EMI', kind: 'EMI', amt: 28450, due: addDays(3) } },
    { id: uid(), type: 'fin', fields: { name: 'SBI Fixed Deposit', kind: 'FD', amt: 200000, due: addDays(58) } },
  ];
  const expense = (title: string, amount: number, category: Category, daysAgo: number): Expense => ({
    id: uid(),
    title,
    amount,
    category,
    date: addDays(-daysAgo),
  });
  const daysAgoISO = (n: number): string => new Date(Date.now() - n * 86400000).toISOString();
  return {
    name: 'Arjun',
    lead: 7,
    nt: { due: true, war: true, pay: true },
    assets,
    rem: assets.flatMap(buildReminders),
    expenses: [
      expense('Car wash and detailing', 1800, 'Vehicle', 2),
      expense('RO membrane replacement', 2350, 'Home', 6),
      expense('Fuel', 3200, 'Vehicle', 9),
      expense('HDFC Regalia bill', 9860, 'Finance', 24),
    ],
    act: [
      { id: uid(), text: 'Added Hyundai Creta', at: daysAgoISO(3) },
      { id: uid(), text: 'Paid: RO membrane replacement', at: daysAgoISO(6) },
    ],
  };
};

// ---------- Pure selectors (pass in slices; wrap in useMemo inside components) ----------

/** Open reminders, soonest first. */
export const getOpenReminders = (rem: Reminder[]): Reminder[] =>
  rem.filter((r) => !r.done).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

/** Health score: 100 minus 15 per overdue reminder and 4 per reminder due within 7 days. Never below 0. */
export const computeHealth = (rem: Reminder[]): number => {
  const open = rem.filter((r) => !r.done);
  const overdueCount = open.filter((r) => daysUntil(r.date) < 0).length;
  const dueSoon7DaysCount = open.filter((r) => {
    const d = daysUntil(r.date);
    return d >= 0 && d <= 7;
  }).length;
  return Math.max(0, 100 - overdueCount * 15 - dueSoon7DaysCount * 4);
};

export const getMonthSpent = (expenses: Expense[]): number =>
  expenses.filter((e) => monthKey(e.date) === currentMonthKey()).reduce((s, e) => s + e.amount, 0);

/** Amount still due this month, including anything overdue. */
export const getMonthDue = (rem: Reminder[]): number =>
  rem.filter((r) => !r.done && monthKey(r.date) <= currentMonthKey()).reduce((s, r) => s + r.amount, 0);

// ---------- Store ----------

export interface NewReminderInput {
  title: string;
  date: string;
  amount?: number;
  assetId?: string;
}

export interface CompleteResult {
  paid: number;
  nextDate?: string;
}

interface OrbitData extends SeedData {
  seen: boolean;
}

interface OrbitActions {
  setSeen: () => void;
  setName: (name: string) => void;
  setLead: (lead: LeadDays) => void;
  toggleNotif: (key: keyof NotifToggles) => void;
  resetToSample: () => void;

  addAsset: (type: AssetType, fields: AssetFields) => string;
  updateAsset: (id: string, fields: AssetFields) => void;
  deleteAsset: (id: string) => void;

  addReminder: (input: NewReminderInput) => void;
  updateReminder: (id: string, patch: NewReminderInput) => void;
  deleteReminder: (id: string) => void;
  snoozeReminder: (id: string, days: SnoozeDays) => string | null;
  completeReminder: (id: string) => CompleteResult | null;

  addExpense: (input: { title: string; amount: number; date: string; category: Category; assetId?: string }) => void;
  deleteExpense: (id: string) => void;
}

export type OrbitStore = OrbitData & OrbitActions & { hydrated: boolean };

export const useOrbitStore = create<OrbitStore>()(
  persist(
    (set, get) => ({
      ...buildSeed(),
      seen: false,
      hydrated: false,

      setSeen: () => set({ seen: true }),
      setName: (name) => set({ name: name.trim() }),
      setLead: (lead) => set({ lead }),
      toggleNotif: (key) => set((s) => ({ nt: { ...s.nt, [key]: !s.nt[key] } })),
      resetToSample: () => set({ ...buildSeed(), seen: true }),

      addAsset: (type, fields) => {
        const asset: Asset = { id: uid(), type, fields };
        set((s) => ({
          assets: [...s.assets, asset],
          rem: [...s.rem, ...buildReminders(asset)],
          act: [makeActivity(`Added ${fields.name}`, asset.id), ...s.act],
        }));
        return asset.id;
      },

      updateAsset: (id, fields) =>
        set((s) => {
          const existing = s.assets.find((a) => a.id === id);
          if (!existing) return s;
          const asset: Asset = { ...existing, fields };
          return {
            assets: s.assets.map((a) => (a.id === id ? asset : a)),
            rem: syncReminders(asset, s.rem),
            act: [makeActivity(`Updated ${fields.name}`, id), ...s.act],
          };
        }),

      deleteAsset: (id) =>
        set((s) => {
          const asset = s.assets.find((a) => a.id === id);
          if (!asset) return s;
          return {
            assets: s.assets.filter((a) => a.id !== id),
            rem: s.rem.filter((r) => r.assetId !== id),
            act: [makeActivity(`Deleted ${asset.fields.name}`), ...s.act],
          };
        }),

      addReminder: ({ title, date, amount, assetId }) =>
        set((s) => ({
          rem: [...s.rem, { id: uid(), assetId, key: 'x', title, date, amount: amount ?? 0, done: false }],
          act: [makeActivity(`Added reminder: ${title}`, assetId), ...s.act],
        })),

      updateReminder: (id, { title, date, amount, assetId }) =>
        set((s) => ({
          rem: s.rem.map((r) => (r.id === id ? { ...r, title, date, amount: amount ?? 0, assetId } : r)),
          act: [makeActivity(`Edited reminder: ${title}`, assetId), ...s.act],
        })),

      deleteReminder: (id) => set((s) => ({ rem: s.rem.filter((r) => r.id !== id) })),

      snoozeReminder: (id, days) => {
        const r = get().rem.find((x) => x.id === id);
        if (!r) return null;
        const date = addDays(days, maxISO(r.date, todayISO()));
        set((s) => ({
          rem: s.rem.map((x) => (x.id === id ? { ...x, date } : x)),
          act: [makeActivity(`Snoozed: ${r.title}`, r.assetId), ...s.act],
        }));
        return date;
      },

      completeReminder: (id) => {
        const s = get();
        const r = s.rem.find((x) => x.id === id);
        if (!r || r.done) return null;
        const asset = r.assetId ? s.assets.find((a) => a.id === r.assetId) : undefined;
        const today = todayISO();
        const paid = r.amount > 0 ? r.amount : 0;

        let rem = s.rem.map((x) => (x.id === id ? { ...x, done: true, doneAt: today } : x));
        let assets = s.assets;
        let expenses = s.expenses;
        let nextDate: string | undefined;

        if (paid > 0) {
          const category: Category = asset ? ASSET_SCHEMA[asset.type].group : 'Other';
          expenses = [{ id: uid(), title: r.title, amount: paid, category, date: today, assetId: r.assetId }, ...expenses];
        }

        if (asset) {
          const f = asset.fields;
          if (r.key === 'svc' && (f.int ?? 0) > 0) {
            nextDate = addMonths(f.int as number, today);
          } else if (r.key === 'due' && (asset.type === 'card' || (asset.type === 'fin' && f.kind !== 'FD'))) {
            nextDate = addMonths(1, r.date);
            while (daysUntil(nextDate) < 0) nextDate = addMonths(1, nextDate);
          }
          if (nextDate) {
            const date = nextDate;
            assets = assets.map((a) => (a.id === asset.id ? { ...a, fields: { ...a.fields, [r.key]: date } } : a));
            rem = [...rem, { ...r, id: uid(), date, done: false, doneAt: undefined }];
          }
        }

        set({
          rem,
          assets,
          expenses,
          act: [makeActivity(`${paid > 0 ? 'Paid' : 'Completed'}: ${r.title}`, r.assetId), ...s.act],
        });
        return { paid, nextDate };
      },

      addExpense: ({ title, amount, date, category, assetId }) =>
        set((s) => ({
          expenses: [{ id: uid(), title, amount, category, date, assetId }, ...s.expenses],
          act: [makeActivity(`Paid: ${title}`, assetId), ...s.act],
        })),

      deleteExpense: (id) => set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) })),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        name: s.name,
        seen: s.seen,
        lead: s.lead,
        nt: s.nt,
        assets: s.assets,
        rem: s.rem,
        expenses: s.expenses,
        act: s.act,
      }),
      // After rehydrating (or finding nothing stored), flag ready. This setState also writes the seed to AsyncStorage on first launch.
      onRehydrateStorage: () => () => {
        useOrbitStore.setState({ hydrated: true });
      },
    },
  ),
);
