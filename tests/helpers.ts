import { Page } from '@playwright/test';

/** Opens a clean DailyTracker session and finishes onboarding. */
export async function startFresh(page: Page, name = 'Raffy', language: 'en' | 'es' = 'es') {
  await page.goto('/?reset=1');
  await page.getByTestId('onboarding-name').waitFor();
  await page.getByTestId(language === 'es' ? 'lang-es' : 'lang-en').click();
  await page.getByTestId('onboarding-name').fill(name);
  await page.getByTestId('onboarding-start').click();
  await page.getByTestId('stat-day').waitFor();
}

/** Returns the current local time as HH:mm, optionally shifted by minutes. */
export function clockOffset(minutes = 0): string {
  const date = new Date(Date.now() + minutes * 60000);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
