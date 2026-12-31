import { useState } from 'react';
import { Redirect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSession } from '@/store/session';
import { BootSkeleton, Button, Field, Kicker, Lead, Screen, Title } from '@/components/ui';
import { detectLanguage } from '@/i18n';

export default function OnboardingScreen() {
  const { t, i18n } = useTranslation();
  const user = useSession((state) => state.user);
  const register = useSession((state) => state.register);
  const [name, setName] = useState('');
  const [language, setLanguage] = useState<'en' | 'es'>(detectLanguage());
  const [saving, setSaving] = useState(false);

  if (user) return <Redirect href="/(tabs)" />;
  if (saving) return <BootSkeleton />;

  return (
    <Screen>
      <Kicker>DailyTracker</Kicker>
      <Title>{t('onboardingTitle')}</Title>
      <Lead>{t('onboardingLead')}</Lead>
      <Field value={name} onChangeText={setName} placeholder={t('yourName')} testID="onboarding-name" />
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        <Button
          label={t('english')}
          testID="lang-en"
          tone={language === 'en' ? 'lit' : 'ghost'}
          onPress={() => {
            setLanguage('en');
            i18n.changeLanguage('en');
          }}
        />
        <Button
          label={t('spanish')}
          testID="lang-es"
          tone={language === 'es' ? 'lit' : 'ghost'}
          onPress={() => {
            setLanguage('es');
            i18n.changeLanguage('es');
          }}
        />
      </View>
      <Button
        label={t('start')}
        testID="onboarding-start"
        onPress={() => {
          setSaving(true);
          void register(name, language);
        }}
      />
    </Screen>
  );
}
