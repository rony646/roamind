import { useEffect, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';
import { isNearBottom } from './isNearBottom';

export function useStickToBottom(sentCount: number) {
  const scroll = useRef<ScrollViewInstance>(null);
  const following = useRef(true);

  useEffect(() => {
    following.current = true;
  }, [sentCount]);

  function onScroll({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>): void {
    following.current = isNearBottom({
      offsetY: nativeEvent.contentOffset.y,
      viewportHeight: nativeEvent.layoutMeasurement.height,
      contentHeight: nativeEvent.contentSize.height,
    });
  }

  function onContentSizeChange(): void {
    if (following.current) {
      scroll.current?.scrollToEnd({ animated: false });
    }
  }

  return { scroll, onScroll, onContentSizeChange };
}
