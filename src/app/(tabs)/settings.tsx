import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ClockPicker } from '@/components/schedule/ClockPicker';
import { Button, Columns, Field, Glass, Kicker, Lead, Screen, Title } from '@/components/ui';
import { AlertSoundPickStatus } from '@/services/alertSound';
import { useSession } from '@/store/session';
import { THEME_NAMES } from '@/theme/palettes';
import { useColors } from '@/theme/useColors';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const colors = useColors();
  const user = useSession((state) => state.user);
  const users = useSession((state) => state.users);
  const setLanguage = useSession((state) => state.setLanguage);
  const setTheme = useSession((state) => state.setTheme);
  const setWaterStart = useSession((state) => state.setWaterStart);
  const chooseAlertSound = useSession((state) => state.chooseAlertSound);
  const clearAlertSound = useSession((state) => state.clearAlertSound);
  const previewAlertSound = useSession((state) => state.previewAlertSound);
  const switchUser = useSession((state) => state.switchUser);
  const addUser = useSession((state) => state.addUser);
  const [name, setName] = useState('');
  const [waterStart, setWaterStartDraft] = useState(user?.waterStartTime ?? '');
  const [soundError, setSoundError] = useState<AlertSoundPickStatus | null>(null);

  const soundMessage =
    soundError === 'invalid'
      ? t('alertSoundInvalid')
      : soundError === 'tooLarge'
        ? t('alertSoundTooLarge')
        : soundError === 'failed'
          ? t('alertSoundFailed')
          : null;

  return (
    <Screen>
      <Kicker>{t('settings')}</Kicker>
      <Title>{t('settings')}</Title>
      <Lead>
        {t('activeUser')}: {user?.name}
      </Lead>
      <Columns
        left={
          <>
            <Glass>
              <Text style={[styles.label, { color: colors.ice }]}>{t('language')}</Text>
              <Button
                label={t('english')}
                testID="settings-en"
                tone={user?.language === 'en' ? 'lit' : 'ghost'}
                onPress={() => setLanguage('en')}
              />
              <Button
                label={t('spanish')}
                testID="settings-es"
                tone={user?.language === 'es' ? 'lit' : 'ghost'}
                onPress={() => setLanguage('es')}
              />
            </Glass>
            <Glass>
              <Text style={[styles.label, { color: colors.ice }]}>{t('theme')}</Text>
              {THEME_NAMES.map((theme) => (
                <Button
                  key={theme}
                  label={t(theme)}
                  testID={`theme-${theme}`}
                  tone={user?.theme === theme ? 'lit' : 'ghost'}
                  onPress={() => setTheme(theme)}
                />
              ))}
            </Glass>
            <Glass>
              <Text style={[styles.label, { color: colors.ice }]}>{t('waterStart')}</Text>
              <Text style={[styles.lead, { color: colors.mist }]}>{t('waterStartLead')}</Text>
              <ClockPicker
                value={waterStart || user?.waterStartTime || ''}
                testID="water-start-time"
                primeEmpty={false}
                onChange={setWaterStartDraft}
                onCommit={(value) => setWaterStart(value)}
              />
            </Glass>
            <Glass>
              <Text style={[styles.label, { color: colors.ice }]}>{t('alertSound')}</Text>
              <Text style={[styles.lead, { color: colors.mist }]}>{t('alertSoundLead')}</Text>
              <Text style={[styles.soundName, { color: colors.ice }]} testID="alert-sound-name">
                {user?.alertSoundName ?? t('alertSoundDefault')}
              </Text>
              <Button
                label={t('chooseAlertSound')}
                testID="alert-sound-pick"
                onPress={async () => {
                  const status = await chooseAlertSound();
                  setSoundError(status === 'saved' || status === 'canceled' ? null : status);
                }}
              />
              {user?.alertSoundUri ? (
                <>
                  <Button
                    label={t('previewAlertSound')}
                    testID="alert-sound-preview"
                    tone="ghost"
                    onPress={() => previewAlertSound()}
                  />
                  <Button
                    label={t('clearAlertSound')}
                    testID="alert-sound-clear"
                    tone="ghost"
                    onPress={() => {
                      clearAlertSound();
                      setSoundError(null);
                    }}
                  />
                </>
              ) : null}
              {soundMessage ? (
                <Text style={[styles.error, { color: colors.danger }]} testID="alert-sound-error">
                  {soundMessage}
                </Text>
              ) : null}
            </Glass>
          </>
        }
        right={
          <Glass>
            <Text style={[styles.label, { color: colors.ice }]}>{t('users')}</Text>
            {users.map((item) => (
              <Button
                key={item.id}
                label={`${item.name}${item.id === user?.id ? ` · ${t('activeUser')}` : ''}`}
                testID={`user-${item.id}`}
                tone={item.id === user?.id ? 'lit' : 'ghost'}
                onPress={() => switchUser(item.id)}
              />
            ))}
            <Field value={name} onChangeText={setName} placeholder={t('yourName')} testID="new-user-name" />
            <Button
              label={t('addUser')}
              testID="add-user"
              onPress={() => {
                addUser(name);
                setName('');
              }}
            />
          </Glass>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: 8 },
  lead: { marginBottom: 8, lineHeight: 20 },
  soundName: { marginBottom: 10, fontWeight: '700' },
  error: { marginTop: 4 }
});
