import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '../../components/ui/Logo';
import { LOGIN_TAGLINE, TITLE } from '../../constants';
import { LoginForm } from './LoginForm';

type LoginScreenProps = {
  onSignedIn: () => void;
};

export function LoginScreen({ onSignedIn }: LoginScreenProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="flex-grow items-center justify-center gap-8 px-4 py-8"
        >
          <View className="items-center gap-3">
            <Logo size="large" />
            <Text className="text-title font-bold tracking-tight text-text">{TITLE}</Text>
            <Text className="text-center text-body text-muted">{LOGIN_TAGLINE}</Text>
          </View>
          <LoginForm onSignedIn={onSignedIn} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
