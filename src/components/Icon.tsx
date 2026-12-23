import {
  AlarmClock, Bell, Car, Check, ChevronLeft, ChevronRight, CreditCard, FileText, History, Home, Landmark,
  LayoutGrid, Pencil, Plug, Plus, Search, Settings, Trash2, User, Wallet, X,
} from 'lucide-react-native';
import React from 'react';
import { colors } from '@/constants/theme';

const ICONS = {
  home: Home, grid: LayoutGrid, bell: Bell, history: History, user: User, plus: Plus, back: ChevronLeft,
  chevron: ChevronRight, car: Car, plug: Plug, card: CreditCard, bank: Landmark, search: Search, check: Check,
  trash: Trash2, edit: Pencil, file: FileText, settings: Settings, wallet: Wallet, close: X, snooze: AlarmClock,
} as const;

export type IconKey = keyof typeof ICONS;

export function Icon({ name, size = 22, color = colors.text, strokeWidth = 1.8 }: { name: IconKey; size?: number; color?: string; strokeWidth?: number }) {
  const Glyph = ICONS[name];
  return <Glyph size={size} color={color} strokeWidth={strokeWidth} />;
}
