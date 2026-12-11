import { Text } from 'react-native';
import { EARLIER_LABEL, TODAY_LABEL, YESTERDAY_LABEL } from '../../constants';
import { EARLIER, TODAY, YESTERDAY, type DayBucket } from './dayBucket';

const bucketLabels: Record<DayBucket, string> = {
  [TODAY]: TODAY_LABEL,
  [YESTERDAY]: YESTERDAY_LABEL,
  [EARLIER]: EARLIER_LABEL,
};

type ConversationSectionHeaderProps = {
  bucket: DayBucket;
};

export function ConversationSectionHeader({ bucket }: ConversationSectionHeaderProps) {
  return (
    <Text className="bg-background px-4 pb-1 pt-4 text-meta uppercase tracking-wider text-muted">
      {bucketLabels[bucket]}
    </Text>
  );
}
