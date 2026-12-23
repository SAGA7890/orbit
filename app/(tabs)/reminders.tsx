import React, { useMemo, useState } from 'react';
import { ReminderRow } from '@/components/ReminderRow';
import { Card, Chip, ChipRow, Empty, Header, IconButton, ListCard, ListRow, Screen } from '@/components/ui';
import { getOpenReminders, useOrbitStore } from '@/store/useOrbitStore';
import { useUI } from '@/store/useUI';
import { daysUntil, formatDate } from '@/utils/dates';

type Tab = 'up' | 'od' | 'done';
const TABS: { key: Tab; label: string }[] = [
  { key: 'up', label: 'Upcoming' },
  { key: 'od', label: 'Overdue' },
  { key: 'done', label: 'Completed' },
];

export default function Reminders() {
  const rem = useOrbitStore((s) => s.rem);
  const open = useUI((s) => s.open);
  const [tab, setTab] = useState<Tab>('up');

  const list = useMemo(() => {
    if (tab === 'done') return rem.filter((r) => r.done).sort((a, b) => ((a.doneAt ?? '') < (b.doneAt ?? '') ? 1 : -1));
    const o = getOpenReminders(rem);
    return tab === 'od' ? o.filter((r) => daysUntil(r.date) < 0) : o.filter((r) => daysUntil(r.date) >= 0);
  }, [rem, tab]);

  const emptyTitle = tab === 'od' ? 'Nothing overdue' : tab === 'done' ? 'Nothing completed yet' : 'No upcoming reminders';

  return (
    <Screen tab>
      <Header title="Reminders" right={<IconButton name="plus" label="Add reminder" bordered onPress={() => open({ kind: 'reminderForm' })} />} />
      <ChipRow>
        {TABS.map((t) => <Chip key={t.key} label={t.label} active={tab === t.key} onPress={() => setTab(t.key)} />)}
      </ChipRow>
      {list.length ? (
        <ListCard>
          {list.map((r) =>
            tab === 'done' ? (
              <ListRow
                key={r.id}
                icon="check"
                title={r.title}
                subtitle={`Completed ${formatDate(r.doneAt ?? r.date)}`}
                onPress={() => open({ kind: 'reminderActions', id: r.id })}
              />
            ) : (
              <ReminderRow key={r.id} r={r} />
            ),
          )}
        </ListCard>
      ) : (
        <Card><Empty title={emptyTitle} message="Tap + to add one." /></Card>
      )}
    </Screen>
  );
}
