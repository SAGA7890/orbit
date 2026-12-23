import type { Tone } from '../constants/theme';

/** All dates in ORBIT are local calendar dates stored as 'YYYY-MM-DD'. */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number): string => String(n).padStart(2, '0');

export const toISO = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISO = (iso: string): Date => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = (): string => toISO(new Date());

/** True only for a real calendar date such as 2027-02-28 (rejects 2027-02-31). */
export const isValidISO = (iso: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  return toISO(parseISO(iso)) === iso;
};

/** Adds days to `base` (defaults to today). */
export const addDays = (n: number, base: string = todayISO()): string => {
  const d = parseISO(base);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

/** Adds months to `base`, clamping to the last day of a shorter month (31 Jan + 1 month = 28 Feb). */
export const addMonths = (n: number, base: string = todayISO()): string => {
  const d = parseISO(base);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return toISO(d);
};

/** Whole days from today to `iso`. Negative means overdue. */
export const daysUntil = (iso: string): number => {
  const a = parseISO(todayISO()).getTime();
  const b = parseISO(iso).getTime();
  return Math.round((b - a) / 86400000);
};

export const maxISO = (a: string, b: string): string => (a >= b ? a : b);

export const monthKey = (iso: string): string => iso.slice(0, 7);
export const currentMonthKey = (): string => monthKey(todayISO());

/** '19 Dec', or '10 Jan 2027' when the year is not the current one. */
export const formatDate = (iso: string): string => {
  const d = parseISO(iso);
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return iso.slice(0, 4) === todayISO().slice(0, 4) ? base : `${base} ${d.getFullYear()}`;
};

/** '19 Dec, 3:05 pm' from a full ISO timestamp. */
export const formatTimestamp = (at: string): string => {
  const d = new Date(at);
  const h = d.getHours();
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${hour12}:${pad(d.getMinutes())} ${h < 12 ? 'am' : 'pm'}`;
};

/** 'Today', 'Tomorrow', 'in 9 days', '3d overdue'. */
export const relativeLabel = (iso: string): string => {
  const n = daysUntil(iso);
  if (n < 0) return `${-n}d overdue`;
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return `in ${n} days`;
};

export const toneForDays = (days: number): Tone => (days < 0 ? 'overdue' : days <= 7 ? 'soon' : 'ok');
export const toneForDate = (iso: string): Tone => toneForDays(daysUntil(iso));

/** Indian digit grouping with the rupee sign: 200000 -> ₹2,00,000. Uses no Intl so it behaves the same on every Android device. */
export const formatINR = (value: number | undefined | null): string => {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return '₹0';
  const negative = n < 0;
  const fixed = Math.abs(n).toFixed(Number.isInteger(n) ? 0 : 2);
  const [whole, frac] = fixed.split('.');
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}` : last3;
  return `${negative ? '-' : ''}₹${grouped}${frac ? `.${frac}` : ''}`;
};

/** Plain number with Indian grouping, e.g. odometer 42,180. */
export const formatNumber = (value: number): string => formatINR(value).replace('₹', '');
