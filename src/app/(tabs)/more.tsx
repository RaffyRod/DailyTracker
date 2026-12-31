import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Glass, Kicker, Lead, Row, Screen, Title } from '@/components/ui';

export default function MoreScreen() {
  const { t } = useTranslation();

  return (
    <Screen>
      <Kicker>{t('more')}</Kicker>
      <Title>{t('more')}</Title>
      <Lead>{t('moreLead')}</Lead>
      <Glass>
        <Row
          title={t('archive')}
          meta={t('completed')}
          divided={false}
          testID="more-archive"
          onPress={() => router.push('/(tabs)/archive')}
        />
        <Row
          title={t('calendars')}
          meta={t('validate')}
          testID="more-calendars"
          onPress={() => router.push('/(tabs)/calendars')}
        />
        <Row
          title={t('vitacora')}
          meta={t('vitacoraMeta')}
          testID="more-vitacora"
          onPress={() => router.push('/(tabs)/vitacora')}
        />
        <Row title={t('focus')} meta={t('focus')} testID="more-focus" onPress={() => router.push('/(tabs)/focus')} />
        <Row
          title={t('settings')}
          meta={`${t('language')} · ${t('theme')} · ${t('alertSound')}`}
          testID="more-settings"
          onPress={() => router.push('/(tabs)/settings')}
        />
      </Glass>
    </Screen>
  );
}
