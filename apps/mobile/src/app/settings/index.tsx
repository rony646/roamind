import { useLocalSearchParams } from 'expo-router';
import { SettingsScreen } from '../../features/settings/SettingsScreen';

export default function SettingsRoute() {
  const { conversationId } = useLocalSearchParams<{ conversationId?: string }>();
  return <SettingsScreen conversationId={conversationId ?? null} />;
}
