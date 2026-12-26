import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ACCOUNT_SECTION_LABEL, PROMPT_PLACEHOLDER } from '../../constants';
import { FormError } from '../../components/ui/FormError';
import { useConfirmSignOut } from '../auth/useConfirmSignOut';
import { AccountCard } from './AccountCard';
import { PromptField } from './PromptField';
import { promptCopy } from './promptTarget';
import { SectionLabel } from './SectionLabel';
import { SettingsHeader } from './SettingsHeader';
import { SignOutRow } from './SignOutRow';
import { usePromptSettings } from './usePromptSettings';

type SettingsScreenProps = {
  conversationId: string | null;
};

export function SettingsScreen({ conversationId }: SettingsScreenProps) {
  const router = useRouter();
  const settings = usePromptSettings(conversationId);
  const copy = promptCopy(settings.target);
  const confirmSignOut = useConfirmSignOut(leaveSettings);
  const placeholder =
    settings.target.kind === 'conversation' && settings.accountPrompt
      ? settings.accountPrompt
      : PROMPT_PLACEHOLDER;

  function leaveSettings(): void {
    if (router.canDismiss()) {
      router.dismissAll();
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <SettingsHeader onBack={router.back} />
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-6 px-4 pb-8 pt-2"
        >
          {settings.userName && settings.email ? (
            <AccountCard name={settings.userName} email={settings.email} />
          ) : null}
          {settings.error ? <FormError message={settings.error} /> : null}
          {settings.loaded ? (
            <PromptField
              label={copy.label}
              hint={copy.hint}
              placeholder={placeholder}
              value={settings.draft}
              tooLong={settings.tooLong}
              canSave={settings.canSave}
              saving={settings.saving}
              saved={settings.saved}
              onChange={settings.setDraft}
              onSave={settings.save}
            />
          ) : null}
          <View className="gap-2">
            <SectionLabel label={ACCOUNT_SECTION_LABEL} />
            <SignOutRow onPress={confirmSignOut} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
