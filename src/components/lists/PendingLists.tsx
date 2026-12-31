import { useTranslation } from 'react-i18next';
import { ListForm } from '@/components/lists/ListForm';
import { PendingListCard } from '@/components/lists/PendingListCard';
import { Lead } from '@/components/ui';
import { useSession } from '@/store/session';

export function PendingLists() {
  const { t } = useTranslation();
  const lists = useSession((state) => state.lists);
  const items = useSession((state) => state.listItems);

  return (
    <>
      <ListForm />
      {lists.length === 0 ? <Lead>{t('emptyLists')}</Lead> : null}
      {lists.map((list) => (
        <PendingListCard key={list.id} list={list} items={items.filter((item) => item.listId === list.id)} />
      ))}
    </>
  );
}
