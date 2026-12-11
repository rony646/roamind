import type { ConversationListItem as Conversation } from '@roamind/shared';
import { SectionList, Text, View } from 'react-native';
import { ConversationListItem } from '../../components/ui/ConversationListItem';
import { SearchField } from '../../components/ui/SearchField';
import { SwipeToDelete } from '../../components/ui/SwipeToDelete';
import {
  CLEAR_SEARCH_LABEL,
  DELETE_LABEL,
  NO_SEARCH_RESULTS_MESSAGE,
  SEARCH_PLACEHOLDER,
} from '../../constants';
import { ConversationSectionHeader } from './ConversationSectionHeader';
import { ConversationsTitle } from './ConversationsTitle';
import { groupByDay } from './groupByDay';
import { timeLabel } from './timeLabel';

type ConversationListProps = {
  conversations: Conversation[];
  query: string;
  onQueryChange: (query: string) => void;
  onOpen: (conversationId: string) => void;
  onDelete: (conversationId: string) => void;
  onNewChat: () => void;
};

export function ConversationList({
  conversations,
  query,
  onQueryChange,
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
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      ListHeaderComponent={
        <View>
          <ConversationsTitle onNewChat={onNewChat} />
          <View className="px-4 pt-3">
            <SearchField
              value={query}
              placeholder={SEARCH_PLACEHOLDER}
              clearLabel={CLEAR_SEARCH_LABEL}
              onChange={onQueryChange}
            />
          </View>
        </View>
      }
      ListEmptyComponent={
        <Text className="px-4 pt-8 text-center text-body text-muted">
          {NO_SEARCH_RESULTS_MESSAGE}
        </Text>
      }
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
