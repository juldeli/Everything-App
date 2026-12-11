// Runs an app the AI wrote, inside a sealed frame. The frame cannot reach this app's own data or the network. Its one
// way out is window.host (see lib/make.ts), which this piece answers: values are kept on the device under this tool.
import { useEffect, useMemo, useRef, useState } from 'react';
import { aiOn } from '../lib/ai';
import { appBrought, appSetup, frameDoc, saveAppBrought, saveAppHtml, writeApp } from '../lib/make';
import { fontById } from '../lib/fonts';
import { read, useStore, write } from '../lib/store';
import { track } from '../lib/track';
import { cleanFields } from '../lib/table';
import type { Tool } from '../recipe/types';
import { type ImportSpec, type Imported, ImportSheet } from './ImportSheet';
import { toast } from '../ui/kit';

type Kv = Record<string, unknown>;
const ROOM = 3_000_000; // about 3MB of saved values for one app: far more than a personal tool needs

export function AppFrame({ tool, wish }: { tool: Tool; wish: string }) {
  const html = useStore<string>('app:' + tool.id, '');
  const fontId = useStore<string | null>('app-font:' + tool.id, null);
  const accent = useStore<string | null>('app-accent:' + tool.id, null);
  const frame = useRef<HTMLIFrameElement>(null);
  const kv = useRef<Kv>(read<Kv>('d:' + tool.id, {}));
  const timer = useRef(0);
  const born = useRef(Date.now());
  const tried = useRef<Set<string>>(new Set()); // versions already sent for repair once: never twice, or a stubborn fault would cost money in a loop
  const [mending, setMending] = useState(false);
  // An import the app asked for: the sheet is open until the person brings rows in or closes it.
  const [imp, setImp] = useState<{ id: number; spec: ImportSpec } | null>(null);
  const reply = (id: number, v: unknown) => frame.current?.contentWindow?.postMessage({ __host: 1, id, v }, '*');

  useEffect(() => {
    born.current = Date.now();
  }, [html]);
  // What the person brought in while the app was being written, handed over until the app has saved anything of its
  // own (then it is the app's, and the copy here is dropped). Worked out once per version, so the frame never reloads.
  const brought = useMemo(() => (Object.keys(kv.current).length ? [] : appBrought(tool.id)), [html, tool.id]);

  useEffect(() => {
    const flush = () => {
      window.clearTimeout(timer.current);
      timer.current = 0;
      write('d:' + tool.id, kv.current);
      if (appBrought(tool.id).length) saveAppBrought(tool.id, []);
    };
    const mend = (err: string) => {
      // Only a fault as the app starts is sent for repair by itself. Later ones are left for the person to describe.
      if (mending || !aiOn() || Date.now() - born.current > 6000 || tried.current.has(html)) return;
      tried.current.add(html);
      setMending(true);
      track('app_repair', { stage: 'start' });
      void writeApp({ kind: 'repair', wish, html, err }, () => {}).then((r) => {
        setMending(false);
        track('app_repair', { stage: r.ok ? 'done' : 'fail', why: r.ok ? null : r.why });
        if (r.ok) saveAppHtml(tool.id, r.html);
        else toast('This app has a fault. Use Change to say what is wrong.');
      });
    };
    const on = (e: MessageEvent) => {
      const win = frame.current?.contentWindow;
      if (!win || e.source !== win) return;
      const d = e.data as { __host?: number; op?: string; id?: number; k?: string; v?: unknown; m?: string } | null;
      if (!d || d.__host !== 1) return;
      if (d.op === 'get' && typeof d.k === 'string') win.postMessage({ __host: 1, id: d.id, v: d.k in kv.current ? kv.current[d.k] : null }, '*');
      else if (d.op === 'set' && typeof d.k === 'string') {
        const next = { ...kv.current, [d.k.slice(0, 80)]: d.v };
        let fits = false;
        try {
          fits = JSON.stringify(next).length <= ROOM;
        } catch {
          /* not something that can be saved */
        }
        if (fits) {
          kv.current = next;
          if (!timer.current) timer.current = window.setTimeout(flush, 400);
        }
        win.postMessage({ __host: 1, id: d.id, v: fits }, '*');
      } else if (d.op === 'import' && typeof d.id === 'number') {
        const spec = (d.v || {}) as { what?: unknown; from?: unknown; fields?: unknown };
        const fields = cleanFields(spec.fields);
        // One at a time, and only with fields to fill. Anything else is answered with nothing.
        if (!fields.length) return win.postMessage({ __host: 1, id: d.id, v: null }, '*');
        setImp((was) => {
          if (was) {
            win.postMessage({ __host: 1, id: d.id, v: null }, '*');
            return was;
          }
          return { id: d.id as number, spec: { what: String(spec.what || 'your data').slice(0, 60), from: String(spec.from || '').slice(0, 240), fields } };
        });
      } else if (d.op === 'err') mend(String(d.m || 'error'));
    };
    window.addEventListener('message', on);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('message', on);
      window.removeEventListener('pagehide', flush);
      if (timer.current) flush();
    };
  }, [tool.id, html, mending, wish]);

  if (!html)
    return (
      <div className="k-empty">
        <p>This app is not on this device.</p>
      </div>
    );
  return (
    <div className="ap-wrap">
      <iframe ref={frame} key={html.length + ':' + html.slice(-40)} className="ap-frame" title={tool.name} sandbox="allow-scripts allow-forms" srcDoc={frameDoc(html, true, appSetup(tool.id), brought, fontById(fontId), accent)} />
      <ImportSheet
        spec={imp?.spec || null}
        onDone={(r: Imported) => {
          if (imp) reply(imp.id, r);
          setImp(null);
        }}
      />
      {mending && (
        <div className="ap-mend" role="status">
          <span className="ap-spin" aria-hidden="true" />
          <b>Fixing a fault</b>
          <span className="small muted">It did not start properly, so it is being put right. About a minute.</span>
        </div>
      )}
    </div>
  );
}
