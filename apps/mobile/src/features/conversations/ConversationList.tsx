import type { ConversationListItem as Conversation } from '@roamind/shared';
import { SectionList } from 'react-native';
import { ConversationListItem } from '../../components/ui/ConversationListItem';
import { SwipeToDelete } from '../../components/ui/SwipeToDelete';
import { DELETE_LABEL } from '../../constants';
import { ConversationSectionHeader } from './ConversationSectionHeader';
import { ConversationsTitle } from './ConversationsTitle';
import { groupByDay } from './groupByDay';
import { timeLabel } from './timeLabel';

type ConversationListProps = {
  conversations: Conversation[];
  onOpen: (conversationId: string) => void;
  onDelete: (conversationId: string) => void;
  onNewChat: () => void;
};

export function ConversationList({
  conversations,
  onOpen,
  onDelete,
  onNewChat,
}: ConversationListProps) {
  const now = new Date();

  return (
    <SectionList
      sections={groupByDay(conversations, now)}
      keyExtractor={(conversation) => conversation.id}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={<ConversationsTitle onNewChat={onNewChat} />}
      renderSectionHeader={({ section }) => <ConversationSectionHeader bucket={section.bucket} />}
      renderItem={({ item }) => (
        <SwipeToDelete label={DELETE_LABEL} onDelete={() => onDelete(item.id)}>
          <ConversationListItem
            title={item.title}
            time={timeLabel(item.updatedAt, now)}
            active={false}
            onPress={() => onOpen(item.id)}
          />
        </SwipeToDelete>
      )}
    />
  );
}
