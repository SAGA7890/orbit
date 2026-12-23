import { useOrbitStore } from '@/store/useOrbitStore';
import { useUI } from '@/store/useUI';
import { formatDate, formatINR } from './dates';
import * as haptics from './haptics';

/** Completes a reminder with haptic feedback and a toast that mentions any payment or next date. */
export function markDone(id: string): void {
  const res = useOrbitStore.getState().completeReminder(id);
  if (!res) return;
  haptics.success();
  const base = res.paid > 0 ? `Paid ${formatINR(res.paid)}` : 'Marked complete';
  useUI.getState().showToast(res.nextDate ? `${base} · next on ${formatDate(res.nextDate)}` : base);
}
