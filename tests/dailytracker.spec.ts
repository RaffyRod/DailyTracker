import { expect, test } from '@playwright/test';
import { clockOffset, startFresh } from './helpers';

test.beforeEach(async ({ page }) => {
  await startFresh(page);
});

test('creates a user profile and shows Halo as the default home', async ({ page }) => {
  await expect(page.getByText('Hola, Raffy')).toBeVisible();
  await expect(page.getByTestId('stat-day')).toBeVisible();
  await expect(page.getByTestId('nexus-hexes')).toHaveCount(0);
});

test('adds a task and archives it with the completion time', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Cerrar factura');
  await page.getByTestId('todo-time').fill('18:30');
  await page.getByTestId('todo-add').click();
  await expect(page.getByTestId('todo-title')).toBeVisible();
  await page.getByText('Cerrar factura').last().click();
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-archive').click();
  await expect(page.getByTestId(/archive-/).filter({ hasText: 'Cerrar factura' })).toBeVisible();
  await expect(page.getByTestId(/archive-/).filter({ hasText: 'Hecha' })).toBeVisible();
});

test('updates day percentage after completing a habit', async ({ page }) => {
  const before = await page.getByTestId('stat-day').innerText();
  await page.getByTestId('tab-habits').click();
  await page.getByText('Caminar').click();
  await page.getByTestId('tab-today').click();
  await expect(page.getByTestId('stat-day')).not.toHaveText(before);
});

test('keeps a notable reminder until the task is marked done', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Llamar al banco');
  await page.getByTestId('todo-time').fill(clockOffset(0));
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await expect(overlay.getByText('ATENCIÓN')).toBeVisible();
  await expect(overlay.getByText('Llamar al banco')).toBeVisible();
  await overlay.getByRole('button', { name: 'Abrir lista' }).click();
  await expect(overlay).toBeHidden();
  await expect(overlay).toBeVisible();
  await overlay.getByRole('button', { name: 'Hecho' }).click();
  await expect(overlay).toBeHidden();
});

test('stops the reminder after the schedule is changed to a later hour', async ({ page }) => {
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Enviar reporte');
  await page.getByTestId('todo-time').fill(clockOffset(0));
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await overlay.getByRole('button', { name: 'Cambiar horario' }).click();
  await page.getByTestId('alert-new-time').fill(clockOffset(90));
  await page.getByTestId('alert-save-time').click();
  await expect(overlay).toBeHidden();
});

test('groups several due items into one notable list', async ({ page }) => {
  const now = clockOffset(0);
  await page.getByTestId('tab-todos').click();
  await page.getByTestId('todo-title').fill('Revisar PR');
  await page.getByTestId('todo-time').fill(now);
  await page.getByTestId('todo-add').click();
  const overlay = page.getByTestId('reminder-overlay');
  await expect(overlay).toBeVisible();
  await overlay.getByRole('button', { name: 'Abrir lista' }).click();
  await expect(overlay).toBeHidden();
  await page.getByTestId('todo-title').fill('Responder a Ana');
  await page.getByTestId('todo-time').fill(now);
  await page.getByTestId('todo-add').click();
  await expect(overlay).toBeVisible();
  await expect(overlay.getByText('2 cosas a esta hora')).toBeVisible();
  await expect(overlay.getByText('Revisar PR')).toBeVisible();
  await expect(overlay.getByText('Responder a Ana')).toBeVisible();
});

test('validates Gmail and Outlook meetings before they enter the plan', async ({ page }) => {
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-calendars').click();
  await page.getByTestId('load-calendars').click();
  await expect(page.getByText('Revisión de diseño')).toBeVisible();
  await expect(page.getByText('Standup de producto')).toBeVisible();
  await page.getByTestId(/take-/).nth(1).click();
  await page.getByTestId(/skip-/).nth(2).click();
  await page.getByTestId('tab-agenda').click();
  await expect(page.getByTestId(/agenda-/).filter({ hasText: 'Revisión de diseño' })).toBeVisible();
  await expect(page.getByTestId(/agenda-/).filter({ hasText: 'Dentista' })).toHaveCount(0);
});

test('switches language to English and theme to Nexus', async ({ page }) => {
  await page.getByTestId('tab-more').click();
  await page.getByTestId('more-settings').click();
  await page.getByTestId('settings-en').click();
  await expect(page.getByText('Settings').first()).toBeVisible();
  await page.getByTestId('theme-nexus').click();
  await page.getByTestId('tab-today').click();
  await expect(page.getByText('Hello, Raffy')).toBeVisible();
  await expect(page.getByTestId('nexus-hexes')).toBeVisible();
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
