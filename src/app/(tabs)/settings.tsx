import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Columns, Field, Glass, Kicker, Lead, Screen, Title } from '@/components/ui';
import { useSession } from '@/store/session';
import { colors } from '@/theme/tokens';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const user = useSession((state) => state.user);
  const users = useSession((state) => state.users);
  const setLanguage = useSession((state) => state.setLanguage);
  const setTheme = useSession((state) => state.setTheme);
  const switchUser = useSession((state) => state.switchUser);
  const addUser = useSession((state) => state.addUser);
  const [name, setName] = useState('');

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
              <Text style={styles.label}>{t('language')}</Text>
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
              <Text style={styles.label}>{t('theme')}</Text>
              <Button
                label={t('halo')}
                testID="theme-halo"
                tone={user?.theme === 'halo' ? 'lit' : 'ghost'}
                onPress={() => setTheme('halo')}
              />
              <Button
                label={t('nexus')}
                testID="theme-nexus"
                tone={user?.theme === 'nexus' ? 'lit' : 'ghost'}
                onPress={() => setTheme('nexus')}
              />
            </Glass>
          </>
        }
        right={
          <Glass>
            <Text style={styles.label}>{t('users')}</Text>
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
  label: { color: colors.ice, marginBottom: 8 }
});
