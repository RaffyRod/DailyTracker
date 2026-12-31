import { expect, Page } from '@playwright/test';
import { expectedWaterGlasses } from '../src/lib/water';

/** Returns the Halo/Nexus greeting shown for the current local hour. */
export function expectedGreeting(name: string, language: 'en' | 'es' = 'es'): string {
  const hour = new Date().getHours();
  if (language === 'es') {
    if (hour < 12) return `Buenos días, ${name}`;
    if (hour < 19) return `Buenas tardes, ${name}`;
    return `Buenas noches, ${name}`;
  }
  if (hour < 12) return `Good morning, ${name}`;
  if (hour < 19) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
}

/** Closes the My Day window if calendar loading opened it. */
export async function closeMyDay(page: Page): Promise<void> {
  const window = page.getByTestId('my-day-window');
  await window.waitFor();
  await page.getByTestId('my-day-close').click();
  await expect(window).toBeHidden();
}

/** Opens a clean DailyTracker session and finishes onboarding. */
export async function startFresh(page: Page, name = 'Raffy', language: 'en' | 'es' = 'es', postponeWater = true) {
  await page.goto('/?reset=1');
  await page.getByTestId('app-skeleton').waitFor({ state: 'hidden' });
  await page.getByTestId('onboarding-name').waitFor();
  await page.getByTestId(language === 'es' ? 'lang-es' : 'lang-en').click();
  await page.getByTestId('onboarding-name').fill(name);
  await page.getByTestId('onboarding-start').click();
  await page.getByTestId('stat-day').waitFor();
  if (!postponeWater || expectedWaterGlasses(null) === 0) return;
  await expect(page.getByTestId('alert-water-later')).toBeVisible();
  await page.getByTestId('alert-water-later').click();
  await expect(page.getByTestId('reminder-overlay')).toBeHidden();
}

/** Returns the current local time as HH:mm, optionally shifted by minutes. */
export function clockOffset(minutes = 0): string {
  return scheduleOffset(minutes).time;
}

/** Returns a local date and clock time shifted by minutes. */
export function scheduleOffset(minutes = 0): { date: string; time: string } {
  const date = new Date(Date.now() + minutes * 60000);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return {
    date: `${year}-${month}-${day}`,
    time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  };
}

/**
 * Picks a date and time with the clock controls.
 * @param page Playwright page
 * @param timeTestID Clock trigger test id
 * @param dateTestID Date control test id
 * @param minutes Offset from now
 */
export async function pickSchedule(
  page: Page,
  timeTestID: string,
  dateTestID: string,
  minutes = 0,
  target = scheduleOffset(minutes)
): Promise<void> {
  const today = scheduleOffset(0).date;
  if (target.date > today) await page.getByTestId(`${dateTestID}-next`).click();
  const [hour, minute] = target.time.split(':');
  await page.getByTestId(timeTestID).click();
  const picker = page.getByTestId('clock-picker');
  await picker.getByTestId(`clock-hour-${hour}`).scrollIntoViewIfNeeded();
  await picker.getByTestId(`clock-hour-${hour}`).click();
  await picker.getByTestId(`clock-minute-${minute}`).scrollIntoViewIfNeeded();
  await picker.getByTestId(`clock-minute-${minute}`).click();
  await picker.getByTestId('clock-save').click();
}
