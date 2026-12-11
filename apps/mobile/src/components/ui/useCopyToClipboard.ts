import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { COPY_FEEDBACK_MS } from '../../constants';

export function useCopyToClipboard(): { copied: boolean; copy: (text: string) => void } {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  function copy(text: string): void {
    void Clipboard.setStringAsync(text).then(() => setCopied(true));
  }

  return { copied, copy };
}
