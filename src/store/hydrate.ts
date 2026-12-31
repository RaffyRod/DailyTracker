import i18n from '@/i18n';
import {
  dropSeededHabits,
  getAlertSound,
  getDayState,
  getMeta,
  listArchive,
  listHabits,
  listMeetings,
  listTaskListItems,
  listTaskLists,
  listTodos,
  listUsers
} from '@/db/repo';
import { User } from '@/db/types';
import { dayKey } from '@/lib/time';
import { toPlayableUri } from '@/services/alertSound';
import { computeStats } from '@/services/stats';

/** Loads every local record that belongs to the active user. */
export async function loadUserData(user: User) {
  await dropSeededHabits(user.id);
  const [todos, meetings, habits, lists, listItems, archive, day, users, sound, waterSnoozeUntil] = await Promise.all([
    listTodos(user.id),
    listMeetings(user.id),
    listHabits(user.id),
    listTaskLists(user.id),
    listTaskListItems(user.id),
    listArchive(user.id),
    getDayState(user.id),
    listUsers(),
    getAlertSound(user.id),
    getMeta(`waterSnooze:${user.id}:${dayKey()}`)
  ]);
  await i18n.changeLanguage(user.language);
  return {
    user: {
      ...user,
      alertSoundName: sound?.name ?? null,
      alertSoundUri: sound ? toPlayableUri(sound) : null
    },
    users,
    todos,
    meetings,
    habits,
    lists,
    listItems,
    archive,
    day,
    waterSnoozeUntil,
    stats: computeStats(todos, habits, meetings, listItems, day.water, day.focus)
  };
}
