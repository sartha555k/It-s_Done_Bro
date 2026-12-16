const dayMilliseconds = 24 * 60 * 60 * 1000;
const calendarLength = 30;
const localDay = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
const dateKey = date => date.toISOString().slice(0, 10);

export const checkInDayKey = date => dateKey(new Date(localDay(date)));

export function checkInCalendar(now, hasCheckIn) {
  // Use the reader's local calendar date, then step through date labels in UTC
  // so daylight saving changes cannot skip or duplicate a dot.
  const today = localDay(now);
  const dateAt = offset => new Date(today - offset * dayMilliseconds);
  const days = Array.from({ length: calendarLength }, (_, index) => {
    const date = dateAt(calendarLength - 1 - index);
    const key = dateKey(date);
    return { date, key, checkedIn: hasCheckIn(key) };
  });

  // A streak remains active through the day before the reader checks in.
  const start = days.at(-1).checkedIn ? 0 : 1;
  let streak = 0;
  while (hasCheckIn(dateKey(dateAt(start + streak)))) streak++;

  return { days, streak };
}
