import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { MOTION_DURATION_MS } from '../../theme/motion';

// A sessao resolve em dezenas de milissegundos num build Release, bem antes de a
// animacao de entrada terminar. Sem um piso, a splash desmonta sem nunca ser vista.
// Entrada, pausa e saida, cada uma com a duracao padrao de movimento.
const PHASES = 3;
export const MINIMUM_SPLASH_MS = MOTION_DURATION_MS * PHASES;

export function useMinimumSplash(): boolean {
  const reducedMotion = useReducedMotion();
  const [elapsed, setElapsed] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const timer = setTimeout(() => setElapsed(true), MINIMUM_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  return !elapsed;
}
