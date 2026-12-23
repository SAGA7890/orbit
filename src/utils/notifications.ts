import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { NotifToggles, Reminder } from '@/types';
import { addDays, formatDate, formatINR, parseISO } from './dates';
import { getOpenReminders } from '@/store/useOrbitStore';
import { isWarrantyKey } from './derived';

const CHANNEL_ID = 'orbit-reminders';
const MAX_SCHEDULED = 60;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#3457D5',
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

const at9am = (iso: string): Date => {
  const d = parseISO(iso);
  d.setHours(9, 0, 0, 0);
  return d;
};

/**
 * Replaces all scheduled notifications with one per open reminder.
 * Each fires `lead` days before the due date at 9:00 am; if that moment has passed,
 * it fires on the due date at 9:00 am instead. Past items are skipped.
 */
export async function scheduleReminders(rem: Reminder[], lead: number, nt: NotifToggles): Promise<number> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!(await ensurePermission())) return 0;

  const now = Date.now();
  const planned: { r: Reminder; when: Date; early: boolean }[] = [];
  for (const r of getOpenReminders(rem)) {
    if (isWarrantyKey(r.key) ? !nt.war : !nt.due) continue;
    let when = at9am(addDays(-lead, r.date));
    let early = true;
    if (when.getTime() <= now) {
      when = at9am(r.date);
      early = false;
    }
    if (when.getTime() <= now) continue;
    planned.push({ r, when, early });
  }
  planned.sort((a, b) => a.when.getTime() - b.when.getTime());

  let count = 0;
  for (const { r, when, early } of planned.slice(0, MAX_SCHEDULED)) {
    const amount = r.amount > 0 ? ` · ${formatINR(r.amount)}` : '';
    await Notifications.scheduleNotificationAsync({
      content: {
        title: r.title,
        body: `${early ? `Due in ${lead} days` : 'Due today'} · ${formatDate(r.date)}${amount}`,
        data: { assetId: r.assetId ?? null, reminderId: r.id },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_ID },
    });
    count += 1;
  }
  return count;
}
