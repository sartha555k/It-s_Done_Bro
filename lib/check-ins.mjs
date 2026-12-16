const dayMilliseconds = 24 * 60 * 60 * 1000;
const localDay = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
const dateKey = date => date.toISOString().slice(0, 10);

export const checkInDayKey = date => dateKey(new Date(localDay(date)));

export function checkInCalendar(now, hasCheckIn) {
  // Use the reader's local calendar date, then step through date labels in UTC
  // so daylight saving changes cannot skip or duplicate a dot.
  const today = localDay(now);
  const todayKey = dateKey(new Date(today));
  const dateAt = offset => new Date(today - offset * dayMilliseconds);
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthLength = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const days = Array.from({ length: monthLength }, (_, index) => {
    const date = new Date(Date.UTC(year, month, index + 1));
    const key = dateKey(date);
    return { date, key, checkedIn: key <= todayKey && hasCheckIn(key) };
  });

  // A streak remains active through the day before the reader checks in.
  const start = days[now.getDate() - 1].checkedIn ? 0 : 1;
  let streak = 0;
  while (hasCheckIn(dateKey(dateAt(start + streak)))) streak++;

  return { days, streak, todayKey };
}
