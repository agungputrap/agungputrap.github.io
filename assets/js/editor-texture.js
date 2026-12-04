const COLORS = {
  bg: '#12142a',
  bar: '#171a33',
  gutter: '#8b93b4',
  dim: '#8b91b4',
  ink: '#a3a9c9',
  keyword: '#c86bd8',
  string: '#7fe3a0',
  number: '#f9c333',
  fn: '#41a6f6',
  caret: '#7fe3a0',
  line: 'rgba(127, 227, 160, 0.06)',
  red: '#ff5c5c',
  yellow: '#f9c333',
  green: '#7fe3a0'
};

const KEYWORDS = new Set([
  'const', 'let', 'function', 'export', 'return', 'if', 'else', 'type',
  'interface', 'async', 'await', 'for', 'of', 'in', 'new', 'import', 'from',
  'extends', 'readonly', 'true', 'false', 'null'
]);

const CODE = [
  { t: "// herd events", c: 'comment' },
  { t: "type Repro =", c: '' },
  { t: "  | 'FRESH'", c: '' },
  { t: "  | 'IB'", c: '' },
  { t: "  | 'DRY';", c: '' },
  { t: '', c: '' },
  { t: "async function", c: '' },
  { t: "recordMilk(input) {", c: '' },
  { t: '  const herd =', c: '' },
  { t: '    await getHerd(', c: '' },
  { t: '      input.id);', c: '' },
  { t: '  return herd.sync({', c: '' },
  { t: '    litres: 12.4,', c: '' },
  { t: '  });', c: '' },
  { t: '}', c: '' }
];

function tokenize(line) {
  if (!line) return [];
  const tokens = [];
  let index = 0;

  while (index < line.length) {
    const char = line[index];

    if (char === '/' && line[index + 1] === '/') {
      tokens.push({ text: line.slice(index), color: COLORS.gutter });
      break;
    }

    if (char === "'" || char === '"' || char === '`') {
      const end = line.indexOf(char, index + 1);
      const stop = end === -1 ? line.length : end + 1;
      tokens.push({ text: line.slice(index, stop), color: COLORS.string });
      index = stop;
      continue;
    }

    if (/[0-9]/.test(char)) {
      let stop = index;
      while (stop < line.length && /[0-9._]/.test(line[stop])) stop += 1;
      tokens.push({ text: line.slice(index, stop), color: COLORS.number });
      index = stop;
      continue;
    }

    if (/[A-Za-z_$]/.test(char)) {
      let stop = index;
      while (stop < line.length && /[A-Za-z0-9_$]/.test(line[stop])) stop += 1;
      const word = line.slice(index, stop);
      const next = line.slice(stop).match(/^\s*\(/);
      let color = COLORS.ink;
      if (KEYWORDS.has(word)) color = COLORS.keyword;
      else if (next) color = COLORS.fn;
      else if (/^[A-Z]/.test(word)) color = COLORS.number;
      tokens.push({ text: word, color });
      index = stop;
      continue;
    }

    let stop = index;
    while (stop < line.length && !/[A-Za-z0-9_$'"`]/.test(line[stop])) stop += 1;
    tokens.push({ text: line.slice(index, stop), color: COLORS.dim });
    index = stop;
  }

  return tokens;
}

export function createEditor({ width = 1024, height = 584 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const barHeight = Math.round(height * 0.07);
  const tabHeight = Math.round(height * 0.062);
  const statusHeight = Math.round(height * 0.058);
  const gutterWidth = Math.round(width * 0.055);
  const padX = Math.round(width * 0.022);
  const lineHeight = Math.round(height * 0.054);
  const fontSize = Math.round(lineHeight * 0.62);

  const bodyTop = barHeight + tabHeight + Math.round(height * 0.03);
  const charWidth = (() => {
    ctx.font = `${fontSize}px ui-monospace, Menlo, monospace`;
    return ctx.measureText('M').width || fontSize * 0.6;
  })();

  const totalChars = CODE.reduce((sum, line) => sum + line.t.length, 0);
  const resetTo = Math.round(totalChars * 0.55);

  let typed = resetTo;
  let holdTimer = 0;
  let idleTimer = 0;

  function lineAtChar(charIndex) {
    let remaining = charIndex;
    for (let i = 0; i < CODE.length; i += 1) {
      const length = CODE[i].t.length;
      if (remaining <= length) {
        return { line: i, column: remaining };
      }
      remaining -= length;
    }
    return { line: CODE.length - 1, column: CODE[CODE.length - 1].t.length };
  }

  function visibleLine(source, limit) {
    if (limit >= source.length) return source;
    return source.slice(0, limit);
  }

  function drawTabs() {
    const y = barHeight;
    const activeWidth = Math.round(width * 0.19);
    const inactiveWidth = Math.round(width * 0.2);

    ctx.fillStyle = COLORS.bar;
    ctx.fillRect(0, y, width, tabHeight);

    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, y, activeWidth, tabHeight);
    ctx.fillStyle = COLORS.caret;
    ctx.fillRect(0, y, activeWidth, Math.max(2, Math.round(height * 0.004)));

    ctx.font = `${Math.round(fontSize * 0.86)}px ui-monospace, Menlo, monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    ctx.fillStyle = COLORS.ink;
    ctx.fillText('mootrack.ts', padX, y + tabHeight / 2);

    ctx.fillStyle = COLORS.bar;
    ctx.fillRect(activeWidth, y, inactiveWidth, tabHeight);

    ctx.fillStyle = COLORS.gutter;
    ctx.fillText('reproduction.ts', activeWidth + padX, y + tabHeight / 2);
  }

  function drawBar() {
    ctx.fillStyle = COLORS.bar;
    ctx.fillRect(0, 0, width, barHeight);

    const dot = Math.round(height * 0.016);
    const gap = Math.round(width * 0.012);
    let x = padX;

    [COLORS.red, COLORS.yellow, COLORS.green].forEach((color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, (barHeight - dot) / 2, dot, dot);
      x += dot + gap;
    });

    ctx.font = `${Math.round(fontSize * 0.9)}px ui-monospace, Menlo, monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.dim;
    ctx.fillText('mootrack — src/domain', x + gap, barHeight / 2);
  }

  function drawStatus(cursor) {
    const y = height - statusHeight;
    ctx.fillStyle = COLORS.bar;
    ctx.fillRect(0, y, width, statusHeight);

    ctx.fillStyle = COLORS.caret;
    ctx.fillRect(0, y, Math.round(width * 0.007), statusHeight);

    ctx.font = `${Math.round(fontSize * 0.82)}px ui-monospace, Menlo, monospace`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = COLORS.string;
    ctx.fillText('main*', padX, y + statusHeight / 2);

    ctx.fillStyle = COLORS.gutter;
    ctx.fillText('TypeScript', padX + Math.round(width * 0.075), y + statusHeight / 2);
    ctx.fillText('UTF-8', padX + Math.round(width * 0.2), y + statusHeight / 2);

    ctx.textAlign = 'right';
    ctx.fillText(`Ln ${cursor.line + 1}, Col ${cursor.column + 1}`, width - padX, y + statusHeight / 2);
  }

  function drawCaret(x, y, blinkOn) {
    if (!blinkOn) return;
    const caretWidth = Math.max(2, Math.round(width * 0.0022));
    ctx.fillStyle = COLORS.caret;
    ctx.fillRect(x, y, caretWidth, Math.round(lineHeight * 0.78));
  }

  function render() {
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    drawBar();
    drawTabs();

    const cursor = lineAtChar(typed);

    ctx.fillStyle = COLORS.line;
    const highlightTop = bodyTop + cursor.line * lineHeight - Math.round(lineHeight * 0.1);
    ctx.fillRect(0, highlightTop, width, lineHeight);

    ctx.font = `${fontSize}px ui-monospace, Menlo, monospace`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';

    let consumed = 0;

    for (let i = 0; i < CODE.length; i += 1) {
      const row = CODE[i];
      const rowY = bodyTop + i * lineHeight;
      const remaining = typed - consumed;
      if (remaining <= 0) break;

      ctx.fillStyle = COLORS.gutter;
      ctx.textAlign = 'right';
      ctx.fillText(String(i + 1), gutterWidth, rowY);
      ctx.textAlign = 'left';

      const shown = visibleLine(row.t, Math.min(remaining, row.t.length));
      const tokens = row.c === 'comment'
        ? [{ text: shown, color: COLORS.gutter }]
        : tokenize(shown);

      let x = gutterWidth + padX;
      tokens.forEach((token) => {
        ctx.fillStyle = token.color;
        ctx.fillText(token.text, x, rowY);
        x += ctx.measureText(token.text).width;
      });

      consumed += row.t.length;
    }

    const caretRow = bodyTop + cursor.line * lineHeight;
    const caretX = gutterWidth + padX + cursor.column * charWidth;
    const isTyping = typed < totalChars;
    const blinkOn = isTyping || Math.floor(idleTimer / 0.53) % 2 === 0;
    drawCaret(caretX, caretRow, blinkOn);

    drawStatus(cursor);
  }

  function tick(delta) {
    if (typed < totalChars) {
      const rate = 30;
      typed = Math.min(totalChars, typed + rate * delta);
      idleTimer = 0;
      holdTimer = 0;
      return true;
    }

    holdTimer += delta;
    idleTimer += delta;

    if (holdTimer > 2.4) {
      typed = resetTo;
      holdTimer = 0;
      idleTimer = 0;
      return true;
    }

    return false;
  }

  render();

  return {
    canvas,
    render,
    tick,
    isAnimating: () => typed < totalChars,
    reset() {
      typed = resetTo;
      holdTimer = 0;
      idleTimer = 0;
      render();
    }
  };
}
