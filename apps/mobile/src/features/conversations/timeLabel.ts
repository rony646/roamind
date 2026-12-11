import { MONTH_LABELS, YESTERDAY_LABEL } from '../../constants';
import { dayBucket, TODAY, YESTERDAY } from './dayBucket';

const CLOCK_DIGITS = 2;
const CLOCK_PAD = '0';

function clockPart(value: number): string {
  return String(value).padStart(CLOCK_DIGITS, CLOCK_PAD);
}

function dateLabel(date: Date, now: Date): string {
  const day = `${date.getDate()} ${MONTH_LABELS[date.getMonth()] ?? ''}`;
  return date.getFullYear() === now.getFullYear() ? day : `${day} ${date.getFullYear()}`;
}

export function timeLabel(updatedAt: string, now: Date): string {
  const date = new Date(updatedAt);
  const bucket = dayBucket(date, now);
  if (bucket === TODAY) {
    return `${clockPart(date.getHours())}:${clockPart(date.getMinutes())}`;
  }
  if (bucket === YESTERDAY) {
    return YESTERDAY_LABEL;
  }
  return dateLabel(date, now);
}
