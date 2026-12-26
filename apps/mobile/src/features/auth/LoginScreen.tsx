import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import Animated, { Easing, FadeInLeft, FadeInRight, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '../../components/ui/Logo';
import {
  HAVE_ACCOUNT_PROMPT,
  LOGIN_LABEL,
  LOGIN_TAGLINE,
  NO_ACCOUNT_PROMPT,
  REGISTER_LABEL,
  TITLE,
} from '../../constants';
import { MOTION_DURATION_MS, MOTION_EASE_OUT } from '../../theme/motion';
import { AuthSwitch } from './AuthSwitch';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

type AuthMode = 'login' | 'register';

type LoginScreenProps = {
  onSignedIn: () => void;
};

const { x1, y1, x2, y2 } = MOTION_EASE_OUT;
const easeOut = Easing.bezier(x1, y1, x2, y2);

const enterRegister = FadeInRight.duration(MOTION_DURATION_MS)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.System);
const enterLogin = FadeInLeft.duration(MOTION_DURATION_MS)
  .easing(easeOut)
  .reduceMotion(ReduceMotion.System);

export function LoginScreen({ onSignedIn }: LoginScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const registering = mode === 'register';

  function switchMode(): void {
    Keyboard.dismiss();
    setMode(registering ? 'login' : 'register');
  }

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
          <Animated.View
            key={mode}
            entering={registering ? enterRegister : enterLogin}
            className="w-full"
          >
            {registering ? (
              <RegisterForm onSignedIn={onSignedIn} />
            ) : (
              <LoginForm onSignedIn={onSignedIn} />
            )}
          </Animated.View>
          <AuthSwitch
            prompt={registering ? HAVE_ACCOUNT_PROMPT : NO_ACCOUNT_PROMPT}
            action={registering ? LOGIN_LABEL : REGISTER_LABEL}
            onPress={switchMode}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
