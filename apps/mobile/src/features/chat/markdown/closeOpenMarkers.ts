const FENCE = '```';
const PAIR = 2;
const INLINE_CODE = '`';
const STRONG = '**';
const EMPHASIS = '*';
const ESCAPE = '\\';
const BLOCK_SEPARATOR = '\n\n';
const DANGLING_OPENER = /(^|\s)[*`]+$/;
const WHITESPACE = /\s/;

type OpenMarker = {
  marker: string;
  index: number;
};

export function closeOpenMarkers(markdown: string): string {
  if (hasOpenFence(markdown)) {
    return markdown;
  }
  const trimmed = markdown.trimEnd();
  if (lastBlockOf(trimmed).includes(FENCE)) {
    return trimmed;
  }
  const text = trimmed.replace(DANGLING_OPENER, '$1').trimEnd();
  const closers = findOpenMarkers(lastBlockOf(text))
    .reverse()
    .map((open) => open.marker);
  return text + closers.join('');
}

function lastBlockOf(text: string): string {
  return text.slice(text.lastIndexOf(BLOCK_SEPARATOR) + 1);
}

function hasOpenFence(markdown: string): boolean {
  const fenceCount = markdown.split(FENCE).length - 1;
  return fenceCount % PAIR !== 0;
}

function findOpenMarkers(block: string): OpenMarker[] {
  const open: OpenMarker[] = [];
  let index = 0;
  while (index < block.length) {
    const marker = markerAt(block, index);
    if (marker === null || isLiteral(block, index, marker)) {
      index += 1;
    } else if (marker === INLINE_CODE) {
      const closing = block.indexOf(INLINE_CODE, index + 1);
      if (closing === -1) {
        return [...open, { marker, index }];
      }
      index = closing + 1;
    } else {
      toggle(open, marker, index);
      index += marker.length;
    }
  }
  return open;
}

function markerAt(block: string, index: number): string | null {
  if (block.startsWith(INLINE_CODE, index)) {
    return INLINE_CODE;
  }
  if (block.startsWith(STRONG, index)) {
    return STRONG;
  }
  if (block.startsWith(EMPHASIS, index)) {
    return EMPHASIS;
  }
  return null;
}

function isLiteral(block: string, index: number, marker: string): boolean {
  const before = block[index - 1];
  const after = block[index + marker.length];
  return before === ESCAPE || (isSpace(before) && isSpace(after));
}

function isSpace(character: string | undefined): boolean {
  return character === undefined || WHITESPACE.test(character);
}

function toggle(open: OpenMarker[], marker: string, index: number): void {
  const existing = open.findLastIndex((entry) => entry.marker === marker);
  if (existing === -1) {
    open.push({ marker, index });
  } else {
    open.splice(existing);
  }
}
