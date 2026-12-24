// Miami Versum · monta o PDF da proposta e do diagnóstico no próprio navegador e baixa o arquivo, sem abrir a janela de impressão.
// O texto continua texto no PDF (dá para selecionar e buscar). Nada é enviado para fora.
import './vendor/jspdf-4.2.1.js';
import * as fonts from './fonts.js';

const PAGE = { w: 612, h: 792 }, M = 54, COL = 150, TOP = 60, END = PAGE.h - 74; // carta, em pontos
const X = M + COL, W = PAGE.w - M - X;
const INK = '#111111', TEXT = '#3a3a3a', MUTE = '#6b6b6b', LINE = '#e4e4e4', RED = '#c92207';
const STYLE = {
  p: { font: 'inter400', size: 10.5, lead: 16, color: TEXT },
  b: { font: 'inter600', size: 10.5, lead: 16, color: INK },
  note: { font: 'inter400', size: 9, lead: 13.5, color: MUTE },
  link: { font: 'inter600', size: 10.5, lead: 16, color: RED },
  pick: { font: 'inter800', size: 21, lead: 25, color: RED, tight: -0.03 },
  tag: { font: 'inter600', size: 8.5, lead: 14, color: RED },
  h2: { font: 'inter800', size: 11, lead: 14.5, color: INK, tight: -0.015 },
  h1: { font: 'inter800', size: 32, lead: 34, color: INK, tight: -0.038 },
};

// sections: [{ h, blocks: [{ kind, text, url?, mark?, rule?, gap? }] }]. Blocos com "keep" ficam junto do bloco seguinte.
// Se a última página ficar quase vazia, tenta de novo com um pouco menos de espaço entre as linhas. Se nem assim couber, vale o normal.
export function build(content) {
  const first = compose(content, 1);
  if (!first.loose) return first.doc.output('blob');
  for (const k of [0.96, 0.92, 0.88]) {
    const tight = compose(content, k);
    if (tight.pages < first.pages) return tight.doc.output('blob');
  }
  return first.doc.output('blob');
}
function compose({ title, small, file, side, sections }, k) {
  const doc = new globalThis.jspdf.jsPDF({ unit: 'pt', format: 'letter', compress: true, putOnlyUsedFonts: true });
  for (const [name, data] of Object.entries(fonts)) { doc.addFileToVFS(`${name}.ttf`, data); doc.addFont(`${name}.ttf`, name, 'normal'); }
  doc.setProperties({ title: file, author: 'Miami Versum', creator: 'miamiversum.com' });

  const use = (s) => { doc.setFont(s.font, 'normal'); doc.setFontSize(s.size); doc.setTextColor(s.color); };
  // Letra que a fonte não tem (emoji, por exemplo) sai do texto em vez de virar um quadrado.
  const safe = (text) => [...String(text ?? '').normalize('NFC')].filter((c) => doc.getFont().metadata.characterToGlyph(c.codePointAt(0))).join('').replace(/\s+/g, ' ').trim();
  const space = (s) => (s.tight || 0) * s.size;
  const width = (text, s) => doc.getTextWidth(text) + space(s) * text.length;
  const put = (text, x, y, s) => { use(s); doc.text(text, x, y, { charSpace: space(s) }); };
  function wrap(text, s, max) {
    use(s);
    const out = [];
    let line = '';
    for (let word of safe(text).split(' ')) {
      if (line && width(`${line} ${word}`, s) <= max) { line += ` ${word}`; continue; }
      if (line) out.push(line);
      // Palavra maior que a coluna, como um endereço comprido.
      while (width(word, s) > max) { let n = word.length - 1; while (n > 1 && width(word.slice(0, n), s) > max) n--; out.push(word.slice(0, n)); word = word.slice(n); }
      line = word;
    }
    if (line) out.push(line);
    return out;
  }
  const rule = (y, x = M) => { doc.setDrawColor(LINE); doc.setLineWidth(0.75); doc.line(x, y, PAGE.w - M, y); };

  let y = TOP;
  const turn = () => { doc.addPage(); y = TOP; };

  // Topo da primeira página
  put('MIAMI', M + 1.5, y - 7, { font: 'mono', size: 5.5, color: INK, tight: 0.36 });
  put('versum', M, y + 13, { font: 'logo', size: 22, color: INK, tight: -0.02 });
  const sideStyle = { ...STYLE.note, size: 9.5 }, sideLine = wrap(side, sideStyle, 300)[0] || '';
  put(sideLine, PAGE.w - M - width(sideLine, sideStyle), y + 13, sideStyle);
  y += 27; rule(y); y += 64 * k;
  // Título em frase, comprido, sai menor.
  const h1 = small ? { ...STYLE.h1, size: 25, lead: 28.5 } : STYLE.h1;
  for (const l of wrap(title, h1, small ? 470 : 420)) { put(l, M, y, h1); y += h1.lead; }
  y += 14;

  for (const sec of sections) {
    const blocks = sec.blocks.map((b) => {
      const s = { ...STYLE[b.kind], lead: STYLE[b.kind].lead * k, ...(b.soft ? { color: INK } : {}) }, indent = b.mark ? 18 : 0;
      return { ...b, s, indent, gap: (b.gap ?? 0) * k, lines: wrap(b.text, s, W - indent) };
    }).filter((b) => b.lines.length);
    if (!blocks.length) continue;
    const head = sec.h ? wrap(sec.h, STYLE.h2, COL - 22) : [];
    // Altura mínima para começar um bloco nesta página: duas linhas dele, e do seguinte quando os dois andam juntos.
    const need = (i) => { const b = blocks[i]; return b.keep && blocks[i + 1] ? b.gap + b.lines.length * b.s.lead + need(i + 1) : b.gap + Math.min(b.lines.length, 2) * b.s.lead; };
    if (y + 26 * k + Math.max(need(0), head.length * STYLE.h2.lead) > END) turn();
    else { if (sec.h) rule(y); y += 26 * k; }
    head.forEach((l, i) => put(l, M, y + i * STYLE.h2.lead, STYLE.h2));
    const floor = y + (head.length - 1) * STYLE.h2.lead;
    const page = doc.getNumberOfPages();
    if (blocks[0].s.size > 16) y += 6;
    blocks.forEach((b, i) => {
      if (i && y + need(i) - b.s.lead > END) turn();
      else if (i) { if (b.rule) rule(y - b.s.lead + (b.s.lead + b.gap - 10.5) / 2 + 3, X); y += b.gap; }
      b.lines.forEach((l, n) => {
        const left = b.lines.length - n;
        if (n && (y > END || (left === 2 && y + b.s.lead > END))) turn();
        if (!n && b.mark) put(b.mark, X, y, { ...STYLE.b });
        put(l, X + b.indent, y, b.s);
        if (b.url) doc.link(X + b.indent, y - b.s.size, width(l, b.s), b.s.lead, { url: b.url });
        y += b.s.lead;
      });
    });
    if (doc.getNumberOfPages() === page) y = Math.max(y, floor + STYLE.h2.lead);
    y += 4;
  }

  const total = doc.getNumberOfPages(), loose = total > 1 && y < TOP + 170;
  for (let n = 1; n <= total; n++) {
    doc.setPage(n); rule(PAGE.h - 50);
    const s = { ...STYLE.note, size: 8 }, right = `© ${new Date().getFullYear()} Miami Versum · Miami, FL · ${n}/${total}`;
    put('marcos@miamiversum.com', M, PAGE.h - 34, s);
    doc.link(M, PAGE.h - 44, 110, 14, { url: 'mailto:marcos@miamiversum.com' });
    use(s); put(right, PAGE.w - M - width(right, s), PAGE.h - 34, s);
  }
  return { doc, pages: total, loose };
}

export function download(content) {
  const url = URL.createObjectURL(build(content));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${content.file.replace(/[\\/:*?"<>|\s]+/g, ' ').trim().slice(0, 120)}.pdf` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

// Do texto do banco para os blocos do PDF.
const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
export const paras = (s) => lines(s).map((text, i) => ({ kind: 'p', text, gap: i ? 8 : 0 }));
export const points = (s) => lines(s).flatMap((x, n) => {
  const i = x.indexOf(':'), first = { kind: 'b', gap: n ? 16 : 0, rule: n > 0 };
  return i > 0 ? [{ ...first, text: x.slice(0, i), keep: true }, { kind: 'p', text: x.slice(i + 1).trim() }] : [{ ...first, text: x }];
});
export const steps = (s) => lines(s).map((text, i) => ({ kind: 'p', text, mark: `${i + 1}.`, gap: i ? 7 : 0 }));
export const pick = (text) => ({ kind: 'pick', text, keep: true });
