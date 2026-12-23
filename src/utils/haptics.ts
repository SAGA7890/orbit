import * as Haptics from 'expo-haptics';

const run = (fn: () => Promise<void>): void => {
  fn().catch(() => undefined);
};

/** Light tap: tab switches, Quick Add. */
export const tap = (): void => run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));

/** Success: Mark Done, saved items. */
export const success = (): void => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));

export const warning = (): void => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
