import type { ConversationListItem } from '@roamind/shared';
import { dayBucket, EARLIER, TODAY, YESTERDAY, type DayBucket } from './dayBucket';

export type ConversationSection = {
  bucket: DayBucket;
  data: ConversationListItem[];
};

const BUCKET_ORDER: DayBucket[] = [TODAY, YESTERDAY, EARLIER];

export function groupByDay(items: ConversationListItem[], now: Date): ConversationSection[] {
  return BUCKET_ORDER.map((bucket) => ({
    bucket,
    data: items.filter((item) => dayBucket(new Date(item.updatedAt), now) === bucket),
  })).filter((section) => section.data.length > 0);
}
