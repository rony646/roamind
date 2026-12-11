import { describe, expect, it } from 'vitest';
import { CODE_SEGMENT, splitMessage, TEXT_SEGMENT } from './splitMessage';

const INTRO = 'Here is the code:';
const OUTRO = 'That is all.';
const CODE = 'def hello():\n    return 1';
const LANGUAGE = 'python';

describe('splitMessage', () => {
  it('keeps plain text as one segment', () => {
    expect(splitMessage(INTRO)).toEqual([{ kind: TEXT_SEGMENT, text: INTRO }]);
  });

  it('splits text and a closed fenced block with its language', () => {
    const content = `${INTRO}\n\`\`\`${LANGUAGE}\n${CODE}\n\`\`\`\n${OUTRO}`;

    expect(splitMessage(content)).toEqual([
      { kind: TEXT_SEGMENT, text: INTRO },
      { kind: CODE_SEGMENT, code: CODE, language: LANGUAGE },
      { kind: TEXT_SEGMENT, text: OUTRO },
    ]);
  });

  it('renders a fence still open while streaming as code', () => {
    const content = `${INTRO}\n\`\`\`\n${CODE}`;

    expect(splitMessage(content)).toEqual([
      { kind: TEXT_SEGMENT, text: INTRO },
      { kind: CODE_SEGMENT, code: CODE, language: undefined },
    ]);
  });

  it('drops blank text between blocks', () => {
    const content = `\`\`\`\n${CODE}\n\`\`\`\n\n\`\`\`\n${CODE}\n\`\`\``;

    expect(splitMessage(content).map((segment) => segment.kind)).toEqual([
      CODE_SEGMENT,
      CODE_SEGMENT,
    ]);
  });

  it('returns nothing for empty content', () => {
    expect(splitMessage('')).toEqual([]);
  });
});
