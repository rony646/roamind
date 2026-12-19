import { describe, expect, it } from 'vitest';
import { closeOpenMarkers } from './closeOpenMarkers';

describe('closeOpenMarkers', () => {
  it('keeps complete markdown as it is', () => {
    const markdown = '## Título\n\nTexto com **negrito**, *itálico* e `código`.';
    expect(closeOpenMarkers(markdown)).toBe(markdown);
  });

  it('closes an open bold marker', () => {
    expect(closeOpenMarkers('Isso é **importante')).toBe('Isso é **importante**');
  });

  it('closes an open italic marker', () => {
    expect(closeOpenMarkers('Isso é *sutil')).toBe('Isso é *sutil*');
  });

  it('closes an open inline code span', () => {
    expect(closeOpenMarkers('Rode `pnpm test')).toBe('Rode `pnpm test`');
  });

  it('closes nested markers in reverse order', () => {
    expect(closeOpenMarkers('**negrito *itálico')).toBe('**negrito *itálico***');
  });

  it('drops a marker that has nothing after it yet', () => {
    expect(closeOpenMarkers('Veja isto **')).toBe('Veja isto');
    expect(closeOpenMarkers('Lista:\n*')).toBe('Lista:');
  });

  it('closes before trailing whitespace', () => {
    expect(closeOpenMarkers('**negrito ')).toBe('**negrito**');
  });

  it('ignores list bullets and math', () => {
    expect(closeOpenMarkers('* um\n* dois')).toBe('* um\n* dois');
    expect(closeOpenMarkers('2 * 3 = 6')).toBe('2 * 3 = 6');
  });

  it('ignores escaped markers', () => {
    expect(closeOpenMarkers('preço \\*promo')).toBe('preço \\*promo');
  });

  it('ignores markers inside inline code', () => {
    expect(closeOpenMarkers('use `a*b` aqui')).toBe('use `a*b` aqui');
  });

  it('leaves an open code fence to the parser', () => {
    const markdown = '```ts\nconst total = a *';
    expect(closeOpenMarkers(markdown)).toBe(markdown);
  });

  it('leaves a closed code block at the end alone', () => {
    const markdown = 'Exemplo:\n\n```py\nprint(2 * 3)\n```';
    expect(closeOpenMarkers(markdown)).toBe(markdown);
  });

  it('only looks at the last paragraph', () => {
    expect(closeOpenMarkers('**antigo\n\nnovo *texto')).toBe('**antigo\n\nnovo *texto*');
  });
});
