import i18n from '@/i18n';
import {
  dropSeededHabits,
  getDayState,
  listArchive,
  listHabits,
  listMeetings,
  listTaskListItems,
  listTaskLists,
  listTodos,
  listUsers
} from '@/db/repo';
import { User } from '@/db/types';
import { computeStats } from '@/services/stats';

/** Loads every local record that belongs to the active user. */
export async function loadUserData(user: User) {
  await dropSeededHabits(user.id);
  const [todos, meetings, habits, lists, listItems, archive, day, users] = await Promise.all([
    listTodos(user.id),
    listMeetings(user.id),
    listHabits(user.id),
    listTaskLists(user.id),
    listTaskListItems(user.id),
    listArchive(user.id),
    getDayState(user.id),
    listUsers()
  ]);
  await i18n.changeLanguage(user.language);
  return {
    user,
    users,
    todos,
    meetings,
    habits,
    lists,
    listItems,
    archive,
    day,
    stats: computeStats(todos, habits, meetings, listItems, day.water, day.focus)
  };
}
