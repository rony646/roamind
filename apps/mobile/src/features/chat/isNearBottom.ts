export const NEAR_BOTTOM_DISTANCE = 80;

export type ScrollMetrics = {
  offsetY: number;
  viewportHeight: number;
  contentHeight: number;
};

export function isNearBottom({ offsetY, viewportHeight, contentHeight }: ScrollMetrics): boolean {
  return contentHeight - viewportHeight - offsetY <= NEAR_BOTTOM_DISTANCE;
}
