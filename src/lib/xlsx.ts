// Reads the first sheet of an Excel file (.xlsx) into rows of text, on the phone. Loaded only when someone picks an
// Excel file. An .xlsx is a zip of XML files: the strings, the styles (which say which numbers are dates) and the
// sheets. Old .xls files are a different format and are not read: the screen asks for CSV or .xlsx instead.
import { strFromU8, unzipSync } from 'fflate';

const MAX_ROWS = 20001;
const MAX_COLS = 60;

const col = (ref: string): number => {
  let n = 0;
  for (const ch of ref.replace(/\d+$/, '')) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
};
const pad = (n: number) => String(n).padStart(2, '0');

/** An Excel day number as a date ('YYYY-MM-DD', with ' HH:MM' when it has a time of day). */
export function serialDate(serial: number, mac1904: boolean): string {
  const ms = Math.round((serial + (mac1904 ? 1462 : 0)) * 86400000);
  const d = new Date(Date.UTC(1899, 11, 30) + ms);
  const day = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const time = d.getUTCHours() || d.getUTCMinutes() ? ` ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` : '';
  return day + time;
}

/** Whether a number format shows a date or a time. */
export function isDateFormat(id: number, code: string): boolean {
  if ((id >= 14 && id <= 22) || (id >= 45 && id <= 47)) return true;
  const bare = code.replace(/"[^"]*"|\[[^\]]*\]|\\./g, '');
  return /[dy]/i.test(bare) || (/h/i.test(bare) && /:/.test(bare));
}

/** Only as many rows as are kept, cut off before anything reads them. A sheet of 450,000 lines held our page still for half a minute, and the
 *  iPhone app takes a page that is silent for ten seconds for a frozen one (22 December 2026, SignOfLife.swift). */
export function firstRows(xml: string): string {
  let at = 0;
  for (let n = 0; n < MAX_ROWS; n++) {
    const end = xml.indexOf('</row>', at);
    if (end < 0) return xml;
    at = end + 6;
  }
  return xml.slice(0, at) + '</sheetData></worksheet>';
}

export function readXlsx(buf: ArrayBuffer): string[][] {
  const files = unzipSync(new Uint8Array(buf), { filter: (f) => /^xl\/(sharedStrings\.xml|styles\.xml|workbook\.xml|_rels\/workbook\.xml\.rels|worksheets\/[^/]+\.xml)$/.test(f.name) });
  const xml = (name: string, cut = (t: string) => t): Document | null => (files[name] ? new DOMParser().parseFromString(cut(strFromU8(files[name])), 'application/xml') : null);
  const all = (doc: Document | Element | null, tag: string): Element[] => (doc ? Array.from(doc.getElementsByTagName(tag)) : []);

  const strings = all(xml('xl/sharedStrings.xml'), 'si').map((si) =>
    all(si, 't')
      .filter((t) => t.parentElement?.tagName !== 'rPh') // phonetic guides are not part of the text
      .map((t) => t.textContent || '')
      .join(''),
  );

  // Which cell styles show dates.
  const styles = xml('xl/styles.xml');
  const codes = new Map<number, string>(all(styles, 'numFmt').map((n) => [Number(n.getAttribute('numFmtId')), n.getAttribute('formatCode') || '']));
  const xfs = all(styles, 'cellXfs')[0];
  const dateStyle = all(xfs || null, 'xf').map((x) => {
    const id = Number(x.getAttribute('numFmtId') || 0);
    return isDateFormat(id, codes.get(id) || '');
  });

  // The first sheet in the workbook's own order.
  const book = xml('xl/workbook.xml');
  const mac1904 = all(book, 'workbookPr').some((w) => /^(1|true)$/.test(w.getAttribute('date1904') || ''));
  const firstId = all(book, 'sheet')[0]?.getAttribute('r:id') || '';
  const rel = all(xml('xl/_rels/workbook.xml.rels'), 'Relationship').find((r) => r.getAttribute('Id') === firstId);
  let path = rel ? 'xl/' + (rel.getAttribute('Target') || '').replace(/^\/?xl\//, '').replace(/^\//, '') : '';
  if (!files[path])
    path =
      Object.keys(files)
        .filter((f) => f.startsWith('xl/worksheets/'))
        .sort()[0] || '';
  const sheet = xml(path, firstRows);
  if (!sheet) return [];

  const rows: string[][] = [];
  for (const r of all(sheet, 'row')) {
    if (rows.length >= MAX_ROWS) break;
    const at = Number(r.getAttribute('r') || rows.length + 1) - 1;
    while (rows.length < at && rows.length < MAX_ROWS) rows.push([]);
    const row: string[] = [];
    for (const c of all(r, 'c')) {
      const i = c.getAttribute('r') ? col(c.getAttribute('r') || 'A') : row.length;
      if (i >= MAX_COLS) continue;
      const t = c.getAttribute('t') || 'n';
      const v = c.getElementsByTagName('v')[0]?.textContent ?? '';
      let text = '';
      if (t === 's') text = strings[Number(v)] ?? '';
      else if (t === 'inlineStr')
        text = all(c, 't')
          .map((x) => x.textContent || '')
          .join('');
      else if (t === 'b') text = v === '1' ? 'TRUE' : 'FALSE';
      else if (t === 'str' || t === 'd' || t === 'e') text = v;
      else if (v !== '') {
        const n = Number(v);
        const st = Number(c.getAttribute('s') || 0);
        text = Number.isFinite(n) ? (dateStyle[st] ? serialDate(n, mac1904) : String(Math.round(n * 1e10) / 1e10)) : v;
      }
      while (row.length < i) row.push('');
      row[i] = text.trim();
    }
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c !== ''));
}
