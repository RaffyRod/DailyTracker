import { useTranslation } from 'react-i18next';
import { ArchiveCard } from '@/components/archive/ArchiveCard';
import { Glass, Kicker, Lead, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';

export default function ArchiveScreen() {
  const { t } = useTranslation();
  const archive = useSession((state) => state.archive);

  return (
    <Screen>
      <Kicker>{t('archive')}</Kicker>
      <Title>{t('archive')}</Title>
      <Glass>
        {archive.length === 0 ? <Lead>{t('emptyArchive')}</Lead> : null}
        {archive.map((entry) => (
          <ArchiveCard key={entry.id} entry={entry} />
        ))}
      </Glass>
    </Screen>
  );
}
