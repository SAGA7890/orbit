import * as Notifications from 'expo-notifications';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useOrbitStore } from '@/store/useOrbitStore';
import { scheduleReminders } from '@/utils/notifications';

/** Keeps scheduled local notifications in step with reminders, the lead time and the toggles. Also opens the asset when a notification is tapped. */
export function useNotificationSync(): void {
  const router = useRouter();
  const hydrated = useOrbitStore((s) => s.hydrated);
  const seen = useOrbitStore((s) => s.seen);
  const rem = useOrbitStore((s) => s.rem);
  const lead = useOrbitStore((s) => s.lead);
  const nt = useOrbitStore((s) => s.nt);
  const last = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!hydrated || !seen) return;
    const t = setTimeout(() => {
      scheduleReminders(rem, lead, nt).catch(() => undefined);
    }, 600);
    return () => clearTimeout(t);
  }, [hydrated, seen, rem, lead, nt]);

  useEffect(() => {
    if (!last || last.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const assetId = last.notification.request.content.data?.assetId;
    router.push(typeof assetId === 'string' && assetId ? `/asset/${assetId}` : '/(tabs)/reminders');
  }, [last, router]);
}
