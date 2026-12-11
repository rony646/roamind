export const TEXT_SEGMENT = 'text';
export const CODE_SEGMENT = 'code';

const FENCE = '```';
const LINE_BREAK = '\n';

export type MessageSegment =
  | { kind: typeof TEXT_SEGMENT; text: string }
  | { kind: typeof CODE_SEGMENT; code: string; language?: string };

type OpenCode = {
  lines: string[];
  language?: string;
};

export function splitMessage(content: string): MessageSegment[] {
  const segments: MessageSegment[] = [];
  let textLines: string[] = [];
  let openCode: OpenCode | null = null;

  for (const line of content.split(LINE_BREAK)) {
    const isFence = line.trimStart().startsWith(FENCE);
    if (isFence && openCode) {
      segments.push(codeSegment(openCode));
      openCode = null;
    } else if (isFence) {
      pushText(segments, textLines);
      textLines = [];
      openCode = { lines: [], language: fenceLanguage(line) };
    } else if (openCode) {
      openCode.lines.push(line);
    } else {
      textLines.push(line);
    }
  }

  if (openCode) {
    segments.push(codeSegment(openCode));
  }
  pushText(segments, textLines);
  return segments;
}

function pushText(segments: MessageSegment[], lines: string[]): void {
  const text = lines.join(LINE_BREAK).trim();
  if (text.length > 0) {
    segments.push({ kind: TEXT_SEGMENT, text });
  }
}

function codeSegment(code: OpenCode): MessageSegment {
  return { kind: CODE_SEGMENT, code: code.lines.join(LINE_BREAK), language: code.language };
}

function fenceLanguage(line: string): string | undefined {
  const language = line.trim().slice(FENCE.length).trim();
  return language.length > 0 ? language : undefined;
}
