// The screen a written app opens with host.importRows: bring in rows the person already has elsewhere, by pasting
// them (what Quizlet's Export copies, or cells copied from a spreadsheet) or by choosing a file (CSV, Excel, a statement
// saved as a web page). It runs outside the sealed app, on the phone; nothing is sent anywhere. The person sees which
// column goes to which of the app's fields and can change it, then the cleaned rows are handed to the app.
// data-own: their file's name and samples of what is in it, which a recording stars out (22 December 2026; track.ts).
import { useEffect, useMemo, useRef, useState } from 'react';
import { type Field, type Table, applyMap, columnsOf, guessMap, headed, readHtmlTable, readJsonRows, readText } from '../lib/table';
import { track } from '../lib/track';
import { STORE } from '../config';
import { Sheet, Slab } from '../ui/kit';

export type ImportSpec = { what: string; from: string; fields: Field[] };
export type Imported = { rows: Record<string, string | number | null>[]; name: string } | null;

const ERR = {
  empty: 'Nothing readable was found in that. Paste rows with one item per line, or choose a CSV or Excel file.',
  old: 'That is an old Excel file. Save it as .xlsx or CSV and choose it again.',
  kind: 'That kind of file cannot be read here. Choose a CSV or Excel (.xlsx) file, or copy the rows and paste them.',
  big: STORE ? 'That file is too big (over 15 MB). Save a shorter date range and choose it again.' : 'That file is too big (over 15 MB). Export a shorter date range and choose it again.',
  broken: STORE ? 'That file could not be read. Try saving it again, or copy the rows and paste them.' : 'That file could not be read. Try exporting it again, or copy the rows and paste them.',
};

export function ImportSheet({ spec, onDone }: { spec: ImportSpec | null; onDone: (r: Imported) => void }) {
  const [step, setStep] = useState<'source' | 'match'>('source');
  const [paste, setPaste] = useState('');
  const [table, setTable] = useState<Table | null>(null);
  const [name, setName] = useState('');
  const [kind, setKind] = useState('paste');
  const [map, setMap] = useState<Record<string, number>>({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  // Start clean each time the sheet opens or closes, and only then. The journey hands in a new copy of the same spec
  // every time its clock redraws the screen (each second while the app is written), and resetting on that wiped
  // whatever had just been pasted before "Use this" could be tapped.
  const open = spec !== null;
  useEffect(() => {
    setStep('source');
    setPaste('');
    setTable(null);
    setErr('');
    setBusy(false);
    if (spec) track('app_import', { stage: 'open', fields: spec.fields.length });
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const fields = spec?.fields || [];
  const rows = useMemo(() => (table && spec ? applyMap(table, fields, map) : []), [table, map, spec]); // eslint-disable-line react-hooks/exhaustive-deps
  const cols = useMemo(() => (table ? columnsOf(table) : []), [table]);
  const missing = fields.filter((f) => f.need && map[f.id] === undefined);

  const take = (got: string[][], from: string, how: string) => {
    setBusy(false);
    if (!got.length) return setErr(ERR.empty);
    const t = headed(got, fields);
    if (!t.rows.length) return setErr(ERR.empty);
    const guess = guessMap(t, fields);
    // A paste of plain columns that line up one to one with what the app wants (a Quizlet export: term, tab,
    // definition) needs no checking: it goes straight in. Files, headers and anything less obvious get the check.
    const plain =
      how === 'paste' &&
      !t.head &&
      fields.length > 0 &&
      fields.every((f) => f.type === 'text') &&
      columnsOf(t).length === fields.length &&
      fields.every((f, i) => guess[f.id] === i);
    if (plain) {
      const ready = applyMap(t, fields, guess);
      if (ready.length) {
        setBusy(false);
        setKind(how);
        track('app_import', { stage: 'done', kind: how, rows: ready.length, fields: fields.length, quick: true });
        return onDone({ rows: ready, name: from });
      }
    }
    setTable(t);
    setName(from);
    setKind(how);
    setMap(guess);
    setErr('');
    setStep('match');
  };
  const pick = async (f: File) => {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (f.size > 15e6) return setErr(ERR.big);
    if (ext === 'xls') return setErr(ERR.old);
    if (['numbers', 'pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg', 'heic', 'zip'].includes(ext)) return setErr(ERR.kind);
    setBusy(true);
    try {
      if (ext === 'xlsx' || ext === 'xlsm') {
        const { readXlsx } = await import('../lib/xlsx');
        return take(readXlsx(await f.arrayBuffer()), f.name, 'xlsx');
      }
      const text = await f.text();
      if (ext === 'json') return take(readJsonRows(text), f.name, 'json');
      if (/<table[\s>]/i.test(text.slice(0, 400000))) return take(readHtmlTable(text), f.name, 'html');
      return take(readText(text), f.name, 'csv');
    } catch {
      setBusy(false);
      setErr(ERR.broken);
    }
  };
  const finish = (r: Imported) => {
    track('app_import', r ? { stage: 'done', kind, rows: r.rows.length, fields: fields.length } : { stage: 'cancel', at: step });
    onDone(r);
  };
  // Dates are shown as people read them; numbers and text as they came.
  const show = (v: string | number | null) => {
    if (v === null || v === '') return 'blank';
    const m = typeof v === 'string' ? v.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?$/) : null;
    if (m) return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + (m[4] ? ' ' + m[4] : '');
    return String(v).slice(0, 40);
  };

  return (
    <Sheet open={!!spec} onClose={() => finish(null)} title={spec ? `Bring in ${spec.what}` : ''} top full={step === 'match'}>
      {step === 'source' ? (
        <>
          {spec?.from && <p className="small muted">{spec.from}</p>}
          <textarea
            className="k-input im-paste"
            value={paste}
            maxLength={2000000}
            placeholder="Paste rows here, one item per line"
            aria-label="Paste rows"
            onChange={(e) => setPaste(e.target.value)}
          />
          {err && (
            <p className="small im-err" role="alert">
              {err}
            </p>
          )}
          <div className="im-two">
            <Slab size="lg" disabled={busy} onClick={() => file.current?.click()}>
              {busy ? 'Reading…' : 'Choose a file'}
            </Slab>
            <Slab tone="acc" size="lg" disabled={!paste.trim() || busy} onClick={() => take(readText(paste), 'Pasted', 'paste')}>
              Use this
            </Slab>
          </div>
          <p className="small muted">CSV and Excel files, and rows copied from a spreadsheet. It is read on this phone and not sent anywhere.</p>
          <input
            ref={file}
            type="file"
            // Files only: with no list here, an iPhone also offers the camera, which this never needs.
            accept=".csv,.tsv,.txt,.json,.xlsx,.xls,.htm,.html,text/csv,text/plain,application/json,text/html"
            hidden
            aria-label="Choose a file"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void pick(f);
            }}
          />
        </>
      ) : (
        <>
          <p className="small muted">
            {table?.rows.length.toLocaleString()} rows in {name === 'Pasted' ? 'what you pasted' : <span data-own>{name}</span>}. Check which column goes where.
          </p>
          <div className="im-map">
            {fields.map((f) => (
              <label key={f.id} className="im-row">
                <span className="clip">
                  {f.label}
                  {!f.need && <span className="muted"> (optional)</span>}
                </span>
                <select
                  className="k-input"
                  data-own
                  value={map[f.id] ?? -1}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setMap((m) => {
                      const next: Record<string, number> = {};
                      for (const [k, c] of Object.entries(m)) if (k !== f.id && c !== v) next[k] = c;
                      if (v >= 0) next[f.id] = v;
                      return next;
                    });
                  }}
                >
                  <option value={-1}>{f.need ? 'Choose a column' : 'Leave it empty'}</option>
                  {cols.map((c) => (
                    <option key={c.i} value={c.i}>
                      {table?.head ? c.name : `${c.name}: ${c.sample || 'blank'}`}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {rows[0] && (
            <p className="small im-first">
              <b>First one: </b>
              <span data-own>
                {fields
                  .filter((f) => map[f.id] !== undefined)
                  .map((f) => `${f.label} ${show(rows[0][f.id])}`)
                  .join(' · ')}
              </span>
            </p>
          )}
          {missing.length > 0 && <p className="small im-err">Choose a column for {missing.map((f) => f.label).join(' and ')}.</p>}
          <div className="grow" />
          <div className="im-two">
            <Slab size="lg" sound="back" onClick={() => setStep('source')}>
              Back
            </Slab>
            <Slab tone="acc" size="lg" sound="pick" disabled={missing.length > 0 || !rows.length} onClick={() => finish({ rows, name })}>
              Bring in {rows.length.toLocaleString()}
            </Slab>
          </div>
        </>
      )}
    </Sheet>
  );
}
