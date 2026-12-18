import { Alert } from 'react-native';
import {
  ALERT_CANCEL_STYLE,
  ALERT_DESTRUCTIVE_STYLE,
  CANCEL_LABEL,
  SIGN_OUT_LABEL,
  SIGN_OUT_MESSAGE,
  SIGN_OUT_TITLE,
} from '../../constants';
import { useSession } from './useSession';

function nothingAfterSignOut(): void {
  return;
}

export function useConfirmSignOut(afterSignOut: () => void = nothingAfterSignOut): () => void {
  const { signOut } = useSession();

  function signOutAndLeave(): void {
    signOut();
    afterSignOut();
  }

  return () => {
    Alert.alert(SIGN_OUT_TITLE, SIGN_OUT_MESSAGE, [
      { text: CANCEL_LABEL, style: ALERT_CANCEL_STYLE },
      { text: SIGN_OUT_LABEL, style: ALERT_DESTRUCTIVE_STYLE, onPress: signOutAndLeave },
    ]);
  };
}
