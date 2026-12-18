import { describe, expect, it } from 'vitest';
import { isNearBottom, NEAR_BOTTOM_DISTANCE } from './isNearBottom';

const viewportHeight = 600;
const contentHeight = 2000;
const bottomOffset = contentHeight - viewportHeight;
const shortContentHeight = 300;

describe('isNearBottom', () => {
  it('is true at the very bottom', () => {
    expect(isNearBottom({ offsetY: bottomOffset, viewportHeight, contentHeight })).toBe(true);
  });

  it('is true within the distance from the bottom', () => {
    const offsetY = bottomOffset - NEAR_BOTTOM_DISTANCE;
    expect(isNearBottom({ offsetY, viewportHeight, contentHeight })).toBe(true);
  });

  it('is false when reading further up', () => {
    const offsetY = bottomOffset - NEAR_BOTTOM_DISTANCE - 1;
    expect(isNearBottom({ offsetY, viewportHeight, contentHeight })).toBe(false);
  });

  it('is true when the content fits on screen', () => {
    expect(isNearBottom({ offsetY: 0, viewportHeight, contentHeight: shortContentHeight })).toBe(
      true,
    );
  });
});
