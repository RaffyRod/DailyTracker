import { expect, test } from '@playwright/test';
import { closeMyDay, expectedGreeting, pickSchedule, scheduleOffset, startFresh } from './helpers';

test.beforeEach(async ({ page }) => {
  await startFresh(page);
});

test('shows a Halo skeleton while the local day hydrates', async ({ page }) => {
  await page.goto('/?reset=1');
  const skeleton = page.getByTestId('app-skeleton');
  await skeleton.or(page.getByTestId('onboarding-name')).waitFor();
  await expect(page.getByTestId('onboarding-name')).toBeVisible();
  await expect(skeleton).toHaveCount(0);
});

test('creates a user profile and shows Halo as the default home', async ({ page }) => {
  await expect(page.getByText(expectedGreeting('Raffy'))).toBeVisible();
  await expect(page.getByTestId('stat-day')).toBeVisible();
  await expect(page.getByTestId('nexus-hexes')).toHaveCount(0);
});

test('adds a task with date and clock time, then archives it', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Cerrar factura');
  await pickSchedule(page, 'todo-time', 'todo-date');
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await overlay.getByRole('button', { name: 'Hecho' }).click();
  await expect(overlay).toBeHidden();
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-archive').click();
  await expect(page.getByTestId(/archive-/).filter({ hasText: 'Cerrar factura' })).toBeVisible();
  await expect(page.getByTestId(/archive-/).filter({ hasText: 'Hecha' })).toBeVisible();
});

test('creates a numbered supermarket list', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('list-title').fill('Supermercado');
  await page.getByTestId('list-add').click();
  await expect(page.getByText('Supermercado')).toBeVisible();
  await page.getByTestId(/^list-item-title-/).fill('Leche');
  await page.getByTestId(/^list-item-add-/).click();
  await page.getByTestId(/^list-item-title-/).fill('Pan');
  await page.getByTestId(/^list-item-add-/).click();
  await page.getByTestId(/^list-item-title-/).fill('Huevos');
  await page.getByTestId(/^list-item-add-/).click();
  await expect(page.getByText('1. Leche')).toBeVisible();
  await expect(page.getByText('2. Pan')).toBeVisible();
  await expect(page.getByText('3. Huevos')).toBeVisible();
});

test('starts with no habits and lets the user add one', async ({ page }) => {
  await page.getByTestId('tab-habits').click();
  await expect(page.getByText('Caminar')).toHaveCount(0);
  await expect(page.getByText('Aún no hay hábitos. Agrega los que quieras seguir.')).toBeVisible();
  await page.getByTestId('habit-title').fill('Caminar');
  await page.getByTestId('habit-add').click();
  await expect(page.getByText('Caminar')).toBeVisible();
});

test('updates day percentage after completing a habit', async ({ page }) => {
  const before = await page.getByTestId('stat-day').innerText();
  await page.getByTestId('tab-habits').click();
  await page.getByTestId('habit-title').fill('Caminar');
  await page.getByTestId('habit-add').click();
  await page.getByText('Caminar').click();
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('stat-day')).not.toHaveText(before);
});

test('keeps a notable reminder until the task is marked done', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Llamar al banco');
  await pickSchedule(page, 'todo-time', 'todo-date');
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await expect(overlay.getByText('ATENCIÓN')).toBeVisible();
  await expect(overlay.getByText('Llamar al banco')).toBeVisible();
  await expect(overlay.getByRole('button', { name: 'Abrir lista' })).toHaveCount(0);
  await overlay.getByRole('button', { name: 'Hecho' }).click();
  await expect(overlay).toBeHidden();
});

test('stops the reminder after the schedule is changed to a later hour', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Enviar reporte');
  await pickSchedule(page, 'todo-time', 'todo-date');
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await overlay.getByRole('button', { name: 'Cambiar horario' }).click();
  await pickSchedule(page, 'alert-new-time', 'alert-new-date', 90);
  await page.getByTestId('alert-save-time').click();
  await expect(overlay).toBeHidden();
});

test('shows the activity alert 10 minutes before the scheduled time', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Reunión lejana');
  await pickSchedule(page, 'todo-time', 'todo-date', 25);
  await page.getByTestId('todo-add').click();
  await expect(page.getByTestId('reminder-overlay')).toHaveCount(0);
  await page.getByTestId('todo-title').fill('Salir al banco');
  await pickSchedule(page, 'todo-time', 'todo-date', 8);
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await expect(overlay.getByText('Salir al banco')).toBeVisible();
  await expect(overlay.getByText(/faltan \d+ min/)).toBeVisible();
  await expect(overlay.getByText('Reunión lejana')).toHaveCount(0);
});

test('groups several due items into one notable list', async ({ page }) => {
  test.setTimeout(150000);
  const dueIn = 12;
  const due = scheduleOffset(dueIn);
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Revisar PR');
  await pickSchedule(page, 'todo-time', 'todo-date', dueIn, due);
  await page.getByTestId('todo-add').click();
  await page.getByTestId('todo-title').fill('Responder a Ana');
  await pickSchedule(page, 'todo-time', 'todo-date', dueIn, due);
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible({ timeout: 130000 });
  await expect(overlay.getByText('2 cosas a esta hora')).toBeVisible();
  await expect(overlay.getByText('Revisar PR')).toBeVisible();
  await expect(overlay.getByText('Responder a Ana')).toBeVisible();
  await expect(overlay.getByText(`Tareas · ${due.time}`).first()).toBeVisible();
});

test('picks any hour and minute from the compact clock wheels', async ({ page }) => {
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-settings').click();
  await page.getByTestId('water-start-time').click();
  const picker = page.getByTestId('clock-picker');
  await expect(picker.getByTestId('clock-hour-wheel')).toBeVisible();
  await expect(picker.getByTestId('clock-minute-wheel')).toBeVisible();
  await picker.getByTestId('clock-hour-23').click();
  await picker.getByTestId('clock-minute-59').click();
  await expect(picker.getByText('23:59')).toBeVisible();
  await picker.getByTestId('clock-hour-08').click();
  await picker.getByTestId('clock-quick-45').click();
  await expect(picker.getByText('08:45')).toBeVisible();
  await picker.getByTestId('clock-save').click();
  await expect(page.getByTestId('water-start-time')).toContainText('08:45');
});

test('asks for a water start time before reminding the glasses', async ({ page }) => {
  await expect(page.getByTestId('reminder-overlay')).toHaveCount(0);
  await page.getByTestId('tab-today').click();
  await expect(page.getByText('Elige la hora de inicio')).toBeVisible();
});

test('reminds to drink water from the start time chosen by the user', async ({ page }) => {
  const start = scheduleOffset(0);
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-settings').click();
  await page.getByTestId('water-start-time').click();
  const picker = page.getByTestId('clock-picker');
  await picker.getByTestId(`clock-hour-${start.time.slice(0, 2)}`).scrollIntoViewIfNeeded();
  await picker.getByTestId(`clock-hour-${start.time.slice(0, 2)}`).click();
  await picker.getByTestId(`clock-minute-${start.time.slice(3)}`).scrollIntoViewIfNeeded();
  await picker.getByTestId(`clock-minute-${start.time.slice(3)}`).click();
  await picker.getByTestId('clock-save').click();
  await expect(page.getByTestId('water-start-time')).toContainText(start.time);
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await expect(overlay.getByText('Toma un vaso de agua')).toBeVisible();
  await expect(overlay.getByText('Vaso 1 de 8')).toBeVisible();
  await page.getByTestId('alert-water-add').click();
  await expect(page.getByTestId('stat-water')).toContainText('13%');
});

test('shows my day after calendars load and tracks progress in the log', async ({ page }) => {
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-calendars').click();
  await expect(page.getByTestId('my-day-window')).toBeVisible();
  await expect(page.getByTestId('my-day-window').getByText('Mi día')).toBeVisible();
  await expect(page.getByTestId('my-day-window').getByText('Revisión de diseño')).toBeVisible();
  await expect(
    page.getByTestId('my-day-window').getByText('Aún no hay hábitos. Agrega los que quieras seguir.')
  ).toBeVisible();
  await page.getByTestId('my-day-vitacora').click();
  await expect(page.getByText('Bitácora').first()).toBeVisible();
  await expect(page.getByText('Ahora')).toBeVisible();
  await expect(page.getByTestId(/vitacora-/).filter({ hasText: 'Revisión de diseño' })).toBeVisible();
});

test('validates Gmail and Outlook meetings before they enter the plan', async ({ page }) => {
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-calendars').click();
  await closeMyDay(page);
  await expect(page.getByText('Revisión de diseño')).toBeVisible();
  await expect(page.getByText('Standup de producto')).toBeVisible();
  await page.getByTestId(/take-/).nth(1).click();
  const overlay = page.getByTestId('reminder-overlay');
  if (await overlay.isVisible()) {
    await overlay.getByRole('button', { name: 'Hecho' }).click();
    await expect(overlay).toBeHidden();
  }
  await page.getByTestId(/skip-/).nth(2).click();
  await page.getByTestId('tab-agenda').click();
  await expect(page.getByTestId(/agenda-/).filter({ hasText: 'Revisión de diseño' })).toBeVisible();
  await expect(page.getByTestId(/agenda-/).filter({ hasText: 'Dentista' })).toHaveCount(0);
});

test('uses a chosen audio file when a task alert appears', async ({ page }) => {
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-settings').click();
  await expect(page.getByTestId('alert-sound-name')).toHaveText('Sonido del teléfono');
  const chooserPromise = page.waitForEvent('filechooser');
  await page.getByTestId('alert-sound-pick').click();
  const chooser = await chooserPromise;
  await chooser.setFiles('tests/fixtures/alert-tone.wav');
  await expect(page.getByTestId('alert-sound-name')).toHaveText('alert-tone.wav');
  await page.getByTestId('alert-sound-preview').click();
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Tomar medicina');
  await pickSchedule(page, 'todo-time', 'todo-date');
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await expect(overlay.getByTestId('alert-sound-playing')).toHaveText('alert-tone.wav');
  await overlay.getByRole('button', { name: 'Hecho' }).click();
  await expect(overlay).toBeHidden();
});

test('switches language to English and theme to Nexus', async ({ page }) => {
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-settings').click();
  await page.getByTestId('settings-en').click();
  await expect(page.getByText('Settings').first()).toBeVisible();
  await page.getByTestId('theme-nexus').click();
  await page.getByTestId('tab-today').click();
  await expect(page.getByText(expectedGreeting('Raffy', 'en'))).toBeVisible();
  await expect(page.getByTestId('nexus-hexes')).toBeVisible();
});

test('switches to the Perla glass theme from settings', async ({ page }) => {
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-settings').click();
  await expect(page.getByTestId('theme-perla')).toBeVisible();
  await expect(page.getByTestId('theme-grafito')).toBeVisible();
  await page.getByTestId('theme-perla').click();
  await page.getByTestId('tab-today').click();
  await expect(page.getByText(expectedGreeting('Raffy'))).toBeVisible();
  await expect(page.getByTestId('stat-day')).toBeVisible();
});

test('keeps each user archive isolated', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Solo de Raffy');
  await page.getByTestId('todo-add').click();
  await page.getByText('Solo de Raffy').last().click();
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-settings').click();
  await page.getByTestId('new-user-name').fill('Ana');
  await page.getByTestId('add-user').click();
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-archive').click();
  await expect(page.getByText('Solo de Raffy')).toHaveCount(0);
  await expect(page.getByText('Todavía no hay nada archivado hoy.')).toBeVisible();
});
