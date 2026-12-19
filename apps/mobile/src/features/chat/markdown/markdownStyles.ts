import { Platform } from 'react-native';
import type { MarkedStyles } from 'react-native-marked';
import { COLORS } from '../../../theme/colors';
import { FONT_SIZE, LINE_HEIGHT } from '../../../theme/typography';

const SEMIBOLD = '600';
const BOLD = '700';
const NO_SPACE = 0;
const HAIRLINE = 1;
const QUOTE_BORDER_WIDTH = 2;
const QUOTE_INDENT = 12;
const CODE_PADDING = 12;
const CORNER_RADIUS = 8;
const CELL_PADDING = 8;
const MONO_FONT = Platform.select({ ios: 'Courier New', default: 'monospace' });

const body = { fontSize: FONT_SIZE.body, lineHeight: LINE_HEIGHT.body, color: COLORS.text };
const heading = { ...body, fontWeight: SEMIBOLD, marginVertical: NO_SPACE } as const;
const underlinedHeading = { ...heading, borderBottomWidth: NO_SPACE, paddingBottom: NO_SPACE };
const mono = { fontFamily: MONO_FONT, fontSize: FONT_SIZE.meta, color: COLORS.text };

export const MARKDOWN_STYLES: MarkedStyles = {
  em: { ...body, fontStyle: 'italic' },
  strong: { ...body, fontWeight: BOLD },
  strikethrough: { ...body, color: COLORS.muted },
  text: body,
  paragraph: { paddingVertical: NO_SPACE },
  link: { ...body, fontStyle: 'normal', textDecorationLine: 'underline' },
  blockquote: {
    borderLeftColor: COLORS.line,
    borderLeftWidth: QUOTE_BORDER_WIDTH,
    paddingLeft: QUOTE_INDENT,
    opacity: 1,
  },
  h1: { ...underlinedHeading, fontSize: FONT_SIZE.title, lineHeight: LINE_HEIGHT.title },
  h2: underlinedHeading,
  h3: heading,
  h4: heading,
  h5: heading,
  h6: heading,
  codespan: { ...mono, fontStyle: 'normal', fontWeight: 'normal', backgroundColor: COLORS.surface },
  code: { padding: CODE_PADDING, backgroundColor: COLORS.surface, borderRadius: CORNER_RADIUS },
  codeText: { ...mono, lineHeight: LINE_HEIGHT.code },
  hr: { borderBottomColor: COLORS.line, borderBottomWidth: HAIRLINE, marginVertical: NO_SPACE },
  list: { marginVertical: NO_SPACE },
  li: body,
  image: { borderRadius: CORNER_RADIUS },
  table: { borderColor: COLORS.line, borderWidth: HAIRLINE, borderRadius: CORNER_RADIUS },
  tableRow: { borderBottomColor: COLORS.line, borderBottomWidth: HAIRLINE },
  tableCell: { padding: CELL_PADDING },
};
