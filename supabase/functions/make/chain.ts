// The next step of an app begins although its phone has gone (26 December 2026, job 4 of Julian's five).
//
// hold.ts lets the step that is being written go on without the phone. The one after it still had to be asked for by the phone, so
// somebody who left during the drawing came back to a drawing and nothing more. Now a phone that is put away hands over what is left:
//
//   { kind: 'next', id, device, steps: [{ job, body }], wait }   the steps still to come, in order, exactly as the phone would send them.
//                     The last one's name is the name of the whole chain. The code goes without its design ('html'): it is taken from
//                     the step before. `wait`: seconds until the first NEW step may begin (a question was left open, so they get a minute).
//   { kind: 'back', id, device }   somebody is looking again. Answers { ok, started }: true when the last step has begun, so the
//                     answers are settled; false when nothing had, and then nothing will: the phone goes on by itself.
//   { kind: 'bell', id, device }   for an iPhone that wants to say "it's ready": a line that is quiet until it is (below).
//   { kind: 'mind' }  the minder, from the database once a minute while there is something to do (20261226_1_chains.sql). It starts what is
//                     due and what has stopped, and it can start nothing else, so it needs no key.
//
// NEVER PAID FOR TWICE. Each step has the name the phone would have used, and `builds` takes a name once. Whoever comes second, the
// phone or our server, is told that it is there already and picks it up. Before a step begins the row here is changed in one go, from
// what it was read as, so two of us cannot begin it together either. A step that stopped half way is begun once more, not again and again.
//
// WHAT IS KEPT: what the phone would have sent for that step (the wish, the answers they tapped, the look), and what the AI wrote, for a
// day at most, or until the phone has it, the build is left, or "Delete my data". Nothing that is saved in an app is ever here.

type Json = Record<string, unknown>;
// deno-lint-ignore no-explicit-any
type Db = { from(table: string): any };
type Link = { job: string; body: Json };
type Row = { id: string; device: string; steps: Link[]; state: string; step: number; tries: number; due: string; at: string; made: string };

export const NAME = /^[A-Za-z0-9_-]{22,40}$/;
/** What may be begun without a phone. */
const MAY = ['design', 'code'];
/** Begun this often in all: each step once, and one more for one that stopped. */
const TRIES = 3;
/** Nothing put away for this long: whoever was writing has stopped (hold.ts has the same). */
const DEAD = 30000;
const DAY = 86_400_000;
const COPIES = ['a', 'b', 'c', 'd'];
const env = (k: string): string => (globalThis as { Deno?: { env: { get(k: string): string | undefined } } }).Deno?.env.get(k) || '';

/** The designed page out of what the AI wrote, letter for letter as the phone cuts it (designOf in src/lib/make.ts; scripts/hold-check.mjs
 *  holds the two together). '' when there is none to go on from: turned down, or cut short. */
export function pageOf(text: string): string {
  const t = text.replace(/^\s*```(?:html)?\s*/i, '').replace(/```\s*$/, '').trim();
  const at = t.search(/<!doctype html|<html[\s>]/i);
  const html = at > 0 ? t.slice(at) : t;
  if (/<!--\s*declined/i.test(t)) return '';
  const body = html.search(/<body[\s>]/i);
  return body > 0 && /<style[\s>]/i.test(html.slice(0, body)) ? html : '';
}

/** Our own mark on a step that we begin ourselves, so that it is not counted for the address of our own server. */
export async function markOf(job: string): Promise<string> {
  const text = new TextEncoder();
  const secret = env('SUPABASE_SERVICE_ROLE_KEY') || env('SUPABASE_SECRET_KEYS');
  if (!secret) return '';
  const key = await crypto.subtle.importKey('raw', text.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, text.encode('chain:' + job)));
  return Array.from(mac.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Sends one step to a copy of this function, as the phone would. 'on': it is being written. 'later': no copy was free. 'no': turned away. */
async function begin(link: Link, device: string, fn: string): Promise<'on' | 'later' | 'no'> {
  const base = `${env('SUPABASE_URL')}/functions/v1/`;
  const from = Math.floor(Math.random() * COPIES.length);
  for (let i = 0; i < COPIES.length; i += 1) {
    try {
      const r = await fetch(base + (/^make-t\d$/.test(fn) ? fn : `make-${COPIES[(from + i) % COPIES.length]}`), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain', 'x-chain': await markOf(link.job) },
        body: JSON.stringify({ ...link.body, job: link.job, device }),
      });
      if (r.ok) return void r.body?.cancel().catch(() => undefined), 'on'; // it goes on without us (hold.ts)
      const why = String(((await r.json().catch(() => null)) as Json | null)?.why || '');
      if (why === 'have') return 'on';
      if (why !== 'retry') return ['busy', 'server', ''].includes(why) ? 'later' : 'no';
    } catch {
      /* the next copy */
    }
  }
  return 'later';
}

/** Goes on with one chain as far as it can go this moment. */
async function goOn(db: Db, row: Row, fn: string): Promise<void> {
  const set = (more: Json) => db.from('chains').update({ ...more, at: new Date().toISOString() }).eq('id', row.id).eq('state', 'waiting').eq('tries', row.tries).select('id');
  let page = '';
  for (let i = 0; i < row.steps.length; i += 1) {
    const link = row.steps[i];
    const { data, error } = await db.from('builds').select('state, text, at').eq('job', link.job).eq('device', row.device).maybeSingle();
    if (error) return;
    const now = data as { state: string; text: string; at: string } | null;
    if (now?.state === 'done') {
      page = link.body.kind === 'design' ? pageOf(now.text) : page;
      // Nothing to go on from (it was turned down, or cut short): the phone says so, and asks again if it is to be asked again.
      if (link.body.kind === 'design' && !page) return void (await set({ state: 'off' }));
      continue;
    }
    if (now?.state === 'writing' && Date.now() - Date.parse(now.at) < DEAD) return; // the end of it comes back here
    if (Date.parse(row.due) > Date.now()) return; // the minder comes when it is time
    if (row.tries >= TRIES) return void (await set({ state: 'off' }));
    const body = link.body.kind === 'code' && i > 0 ? { ...link.body, html: page } : link.body;
    if (body.kind === 'code' && !body.html) return void (await set({ state: 'off' }));
    // Only one of us gets past here, and nobody does once the phone is back.
    const { data: mine } = await set({ tries: row.tries + 1, step: i });
    if (!Array.isArray(mine) || !mine.length) return;
    row.tries += 1;
    // What stopped half way goes, or its name would be taken. Only as it was read: a phone may have begun it again since.
    if (now) await db.from('builds').delete().eq('job', link.job).eq('at', now.at);
    const said = await begin({ job: link.job, body }, row.device, fn);
    if (said === 'no') await set({ state: 'off' });
    if (said === 'later') await set({ tries: row.tries - 1, step: i - 1 }); // it never began: the next minute tries again
    return;
  }
  await set({ state: 'done' });
}

/** A step of this phone has just ended: whatever was to come after it begins. */
export async function after(db: Db, device: string, fn: string): Promise<void> {
  try {
    const { data } = await db.from('chains').select('*').eq('device', device).eq('state', 'waiting');
    for (const row of (data || []) as Row[]) await goOn(db, row, fn);
  } catch {
    /* the minder comes within a minute */
  }
}
/** Its phone has it all, or the build was left. */
export const forget = (db: Db, job: string, device: string): Promise<void> => db.from('chains').delete().eq('id', job).eq('device', device).then(() => undefined, () => undefined);

const clean = (v: unknown): Link[] | null => {
  if (!Array.isArray(v) || !v.length || v.length > MAY.length || JSON.stringify(v).length > 400000) return null;
  const all = v.map((x) => x as Link);
  const good = all.every((x) => x && typeof x === 'object' && NAME.test(String(x.job)) && x.body && typeof x.body === 'object' && MAY.includes(String(x.body.kind)));
  return good && new Set(all.map((x) => x.job)).size === all.length ? all.map((x) => ({ job: x.job, body: x.body })) : null;
};

/** Until this long after it was asked a bell keeps its line: a worker lives 400 seconds. */
const RINGS = 370_000;
/**
 * An iPhone lets a download go on while our app sleeps, and wakes it when that is over (Bell, in ios/App/App/Feel.swift). This is one: it says
 * nothing until the app is written, and then one word: done, off (nothing will come of it), or writing (ask again). A space now and then
 * keeps the line, which ends after 150 silent seconds. It carries nothing of the app.
 */
export function bell(db: Db, id: string, device: string): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  let gone = false;
  return new ReadableStream({
    async start(c) {
      const t0 = Date.now();
      let state = 'writing';
      let last = t0;
      while (!gone && Date.now() - t0 < RINGS) {
        const { data, error } = await db.from('chains').select('state').eq('id', id).eq('device', device).maybeSingle();
        // Handed over this very second, it may not be there yet.
        if (!error) state = data ? (data as { state: string }).state : Date.now() - t0 < 10_000 ? 'writing' : 'off';
        if (state === 'done' || state === 'off') break;
        state = 'writing';
        await new Promise((ok) => setTimeout(ok, 3000));
        if (!gone && Date.now() - last > 20_000) (last = Date.now()), c.enqueue(enc.encode(' '));
      }
      if (gone) return;
      c.enqueue(enc.encode(JSON.stringify({ ok: true, state })));
      c.close();
    },
    cancel: () => void (gone = true),
  });
}

/** The three questions above. Null when it is none of them. */
export async function chain(db: Db, b: Json, device: string, fn: string, stay: (p: Promise<unknown>) => void): Promise<{ body: Json; status?: number } | null> {
  const kind = String(b.kind || '');
  if (kind === 'mind') {
    const now = Date.now();
    const old = new Date(now - DAY).toISOString();
    const { data } = await db.from('chains').select('*').in('state', ['waiting', 'done', 'off']);
    const all = ((data || []) as Row[]).slice(0, 200);
    stay(
      (async () => {
        for (const row of all) {
          if (row.made < old) {
            await db.from('builds').delete().in('job', row.steps.map((x) => x.job));
            await db.from('chains').delete().eq('id', row.id);
          } else if (row.state === 'waiting') await goOn(db, row, fn);
          // What is finished is not an hour old for the job that empties `builds` until its day is over.
          else if (row.state === 'done' && now - Date.parse(row.at) > 25 * 60_000) {
            const at = new Date().toISOString();
            await db.from('builds').update({ at }).in('job', row.steps.map((x) => x.job)).eq('state', 'done');
            await db.from('chains').update({ at }).eq('id', row.id).eq('state', 'done');
          }
        }
      })().catch(() => undefined),
    );
    return { body: { ok: true, n: all.length } };
  }
  if (kind !== 'next' && kind !== 'back') return null;
  const id = String(b.id || '');
  if (!NAME.test(id) || !device) return { body: { ok: false, why: 'bad_request' }, status: 400 };
  if (kind === 'back') {
    // Taken off, unless its last step has begun.
    const { data, error } = await db.from('chains').select('steps, step, tries, state').eq('id', id).eq('device', device).maybeSingle();
    if (error) return { body: { ok: false, why: 'server' }, status: 500 };
    const row = data as Row | null;
    if (!row) return { body: { ok: true, started: false } };
    if (row.state === 'done' || row.step >= row.steps.length - 1) return { body: { ok: true, started: row.state !== 'off' } };
    const { data: off, error: not } = await db.from('chains').update({ state: 'off' }).eq('id', id).eq('device', device).eq('tries', row.tries).lt('step', row.steps.length - 1).select('id');
    if (not) return { body: { ok: false, why: 'server' }, status: 500 };
    if (Array.isArray(off) && off.length) return { body: { ok: true, started: false } };
    return chain(db, b, device, fn, stay); // it went on that very moment: looked at again
  }
  const steps = clean(b.steps);
  if (!steps || steps[steps.length - 1].job !== id) return { body: { ok: false, why: 'bad_request' }, status: 400 };
  const due = new Date(Date.now() + Math.min(300, Math.max(0, Math.floor(Number(b.wait) || 0))) * 1000).toISOString();
  const at = new Date().toISOString();
  const row = { id, device, steps, state: 'waiting', step: -1, tries: 0, due, at, made: at };
  // One chain for a phone: an older one of its is over.
  await db.from('chains').delete().eq('device', device).neq('id', id);
  const { error } = await db.from('chains').upsert(row);
  if (error) return { body: { ok: false, why: 'server' }, status: 500 };
  stay(goOn(db, row, fn).catch(() => undefined));
  return { body: { ok: true } };
}
