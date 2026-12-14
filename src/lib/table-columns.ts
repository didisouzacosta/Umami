export interface ColumnTrack {
  /** Faixa em `grid-template-columns`. */
  track: string;
  /** A largura vem do nome da coluna e do `minWidth`: o conteúdo das células não a empurra. */
  fixed: boolean;
  /** Mínimo das células, que garante a largura pedida. */
  minWidth?: string;
}

// Traduz a largura pedida no DataColumn para uma faixa nunca menor que o nome da coluna. Em
// `minmax(a, b)`, quando `a` passa de `b`, vale o `a`.
export function getColumnTrack(width = '1fr'): ColumnTrack {
  if (/^[\d.]+px$/.test(width)) {
    return { track: `minmax(max-content, ${width})`, fixed: true, minWidth: width };
  }

  const range = width.match(/^minmax\(\s*([\d.]+px)\s*,\s*(.+?)\s*\)$/);

  if (range) {
    return { track: `minmax(max-content, ${range[2]})`, fixed: true, minWidth: range[1] };
  }

  return { track: width, fixed: false };
}
