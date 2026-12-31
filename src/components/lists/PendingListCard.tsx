import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Field, Glass, Row } from '@/components/ui';
import { TaskList, TaskListItem } from '@/db/types';
import { formatSchedule } from '@/lib/time';
import { useSession } from '@/store/session';
import { colors } from '@/theme/tokens';

type PendingListCardProps = {
  list: TaskList;
  items: TaskListItem[];
};

/** Renders one pending list with numbered items, like a supermarket checklist. */
export function PendingListCard({ list, items }: PendingListCardProps) {
  const { t } = useTranslation();
  const addListItem = useSession((state) => state.addListItem);
  const markListItemDone = useSession((state) => state.markListItemDone);
  const [title, setTitle] = useState('');
  const ordered = [...items].sort((a, b) => a.position - b.position);

  return (
    <Glass>
      <View testID={`list-${list.id}`}>
        <Text style={styles.title}>{list.title}</Text>
        {list.scheduledAt ? <Text style={styles.meta}>{formatSchedule(list.scheduledAt)}</Text> : null}
        {ordered.map((item) => (
          <Row
            key={item.id}
            title={t('numberedItem', { n: item.position, title: item.title })}
            meta={item.status === 'done' ? t('done') : t('pending')}
            done={item.status === 'done'}
            testID={`list-item-${item.id}`}
            onPress={() => markListItemDone(item.id)}
          />
        ))}
        <Field
          value={title}
          onChangeText={setTitle}
          placeholder={t('listItem')}
          testID={`list-item-title-${list.id}`}
        />
        <Button
          label={t('addListItem')}
          testID={`list-item-add-${list.id}`}
          onPress={() => {
            addListItem(list.id, title);
            setTitle('');
          }}
        />
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.ice, fontSize: 20, fontWeight: '700', marginBottom: 4 },
  meta: { color: colors.mist, marginBottom: 8 }
});
