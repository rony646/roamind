export const TODAY = 'today';
export const YESTERDAY = 'yesterday';
export const EARLIER = 'earlier';

export type DayBucket = typeof TODAY | typeof YESTERDAY | typeof EARLIER;

function isSameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

export function dayBucket(date: Date, now: Date): DayBucket {
  if (isSameDay(date, now)) {
    return TODAY;
  }
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  return isSameDay(date, yesterday) ? YESTERDAY : EARLIER;
}
