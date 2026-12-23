import { create } from 'zustand';

export type Sheet =
  | { kind: 'quickAdd' }
  | { kind: 'snooze'; id: string }
  | { kind: 'reminderActions'; id: string }
  | { kind: 'reminderForm'; id?: string; assetId?: string }
  | { kind: 'expense'; assetId?: string }
  | { kind: 'name' }
  | { kind: 'confirm'; title: string; message?: string; confirmLabel: string; onConfirm: () => void };

interface UIState {
  sheet: Sheet | null;
  toast: { id: number; message: string; error: boolean } | null;
  open: (sheet: Sheet) => void;
  close: () => void;
  showToast: (message: string, error?: boolean) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
let toastId = 0;

export const useUI = create<UIState>((set) => ({
  sheet: null,
  toast: null,
  open: (sheet) => set({ sheet }),
  close: () => set({ sheet: null }),
  showToast: (message, error = false) => {
    if (toastTimer) clearTimeout(toastTimer);
    toastId += 1;
    set({ toast: { id: toastId, message, error } });
    toastTimer = setTimeout(() => set({ toast: null }), 2600);
  },
}));
