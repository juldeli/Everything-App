// A step that goes on when the phone cannot listen (22 December 2026, row 10.2 of tests/launch.md).
//
// An iPhone stops our page when it locks or another app comes to the front, and the request that was being answered ends with it.
// The writing used to end there too, and about 40 US cents of it was lost. Now a phone may send a name of its own making with a
// step (`job`). That step no longer hangs on the phone's line: it is read to its end here, whoever is listening, and what has been
// written so far is kept in the table `builds` until the phone says that it has it.
//
//   { kind: 'code', job, device, ... }     any step in HELD, as ever, and answered as ever, with the header X-Job. The same name a
//                                          second time starts nothing: 409 { ok: false, why: 'have' }, and the phone picks it up.
//   { kind: 'pick-up', job, device, from }  gives { ok: true, state: 'writing' or 'done', from, text }: what there is, from that letter on.
//                                          Or { ok: true, state: 'failed', why }: 'none', there is no such step (it never came, or it
//                                          has been taken away), or 'lost', whoever was writing it has stopped.
//   { kind: 'drop', job, device }           the phone has it, or somebody pressed Stop: what is kept goes at once, and if it is still
//                                          being written, that ends within a few seconds.
//
// Only the phone that made the name is given anything. Asking for the rest calls no AI, is written down nowhere and counts as no
// build: not towards a day's limit, and not for the one build at a time (ai_claim). A phone that sends no `job` is served as it
// always was, and so is everyone while the table is not there.
//
// WHAT IS KEPT, AND FOR HOW LONG. A row holds what the AI wrote for one step of one app, and nothing anybody saved in an app. It goes
// when the phone has it, and a job of the database takes away anything over an hour old (supabase/migrations/20261222_9b_builds_old.sql).

import { NAME as ID, after, bell, chain, forget, markOf } from './chain.ts';

type Json = Record<string, unknown>;
// The database client, as far as it is used here. (Its own types come with the function that hands it over.)
// deno-lint-ignore no-explicit-any
type Db = { from(table: string): any };
type Step = (req: Request) => Promise<Response>;

/** The steps that may be held: each writes something the phone waits for. (plan and replan: an app made from a description.) */
const HELD = ['ask', 'design', 'code', 'whole', 'draw', 'build', 'change', 'edit', 'repair', 'plan', 'replan'];
const NAME = /^[A-Za-z0-9_-]{22,40}$/;
// How often what is written is put away: seldom while the phone is reading it as it comes (then it is for a phone that is about to be
// switched off), often once it is not, because that is also how a Stop is heard. A worker has two seconds of computing in all.
const SELDOM = 4000;
const OFTEN = 2000;
/** Nothing put away for this long: whoever was writing has stopped. (A worker is ended after 400 seconds, whatever it is doing.) */
const DEAD = 30000;
const LONGEST = 400000;

const keepAlive = (p: Promise<unknown>): void => (globalThis as { EdgeRuntime?: { waitUntil?: (p: Promise<unknown>) => void } }).EdgeRuntime?.waitUntil?.(p);
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** What there is of a step, for the phone that asked for it. */
async function rest(db: Db, job: string, device: string, given: unknown): Promise<Json> {
  const { data, error } = await db.from('builds').select('kind, state, text, at').eq('job', job).eq('device', device).maybeSingle();
  if (error) return { ok: false, why: 'server' };
  const row = data as { kind: string; state: string; text: string; at: string } | null;
  if (!row) return { ok: true, state: 'failed', why: 'none' };
  if (row.state === 'writing' && Date.now() - Date.parse(row.at) > DEAD) {
    // Its hold on "one build at a time" would turn the next try away for up to 400 seconds. Only its own: a later one stays.
    await db.from('ai_inflight').delete().eq('device', device).eq('kind', row.kind).lt('started', row.at);
    return { ok: true, state: 'failed', why: 'lost' };
  }
  if (row.state !== 'writing' && row.state !== 'done') return { ok: true, state: 'failed', why: 'lost' };
  const from = Math.min(Math.max(0, Math.floor(Number(given) || 0)), row.text.length);
  return { ok: true, state: row.state, from, text: row.text.slice(from) };
}

/** Wraps the app writer: everything above, round a `step` that knows nothing of it. */
export const holding =
  (db: Db, cors: (req: Request) => Record<string, string>, step: Step): Step =>
  async (req) => {
    if (req.method !== 'POST') return step(req);
    const b = (await req.clone().json().catch(() => null)) as Json | null;
    const kind = String(b?.kind || '');
    const picks = kind === 'pick-up' || kind === 'drop';
    const fn = new URL(req.url).pathname.split('/').pop() || 'make';
    if (b && ['next', 'back', 'mind'].includes(kind)) {
      const d = String(b.device || '').slice(0, 40).replace(/[^A-Za-z0-9_-]/g, '');
      const r = await chain(db, req, b, d, fn, keepAlive);
      if (r) return new Response(JSON.stringify(r.body), { status: r.status || 200, headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    if (b && kind === 'bell') {
      const d = String(b.device || '').slice(0, 40).replace(/[^A-Za-z0-9_-]/g, '');
      if (!d || !ID.test(String(b.id || ''))) return step(req);
      return new Response(bell(db, String(b.id), d), { headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    if (!picks && (!b?.job || !HELD.includes(kind))) return step(req);
    const job = typeof b?.job === 'string' && NAME.test(b.job) ? b.job : '';
    const device = String(b?.device || '').slice(0, 40).replace(/[^A-Za-z0-9_-]/g, '');
    const say = (body: Json, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    if (!job || !device) return picks ? say({ ok: false, why: 'bad_request' }, 400) : step(req);
    if (kind === 'pick-up') {
      const r = await rest(db, job, device, b?.from);
      return say(r, r.ok ? 200 : 500);
    }
    if (kind === 'drop') {
      const { error } = await db.from('builds').delete().eq('job', job).eq('device', device);
      await forget(db, job, device); // what was still to come after it (chain.ts)
      return error ? say({ ok: false, why: 'server' }, 500) : say({ ok: true });
    }

    // Written down before anything else is done, so that a phone cut off this very moment finds it, and a second request with the
    // same name starts nothing.
    const { error } = await db.from('builds').insert({ job, device, kind }).then((r: { error: { code?: string } | null }) => r, () => ({ error: {} }));
    if (error?.code === '23505') return say({ ok: false, why: 'have' }, 409);
    if (error) return step(req); // nowhere to keep it: as it always was
    const away = (): Promise<void> => db.from('builds').delete().eq('job', job).then(() => undefined, () => undefined);

    let over: () => void = () => undefined;
    keepAlive(new Promise<void>((r) => (over = r))); // the worker stays until this is done, with or without the phone
    let text = '';
    const line: { phone: ReadableStreamDefaultController<Uint8Array> | null } = { phone: null }; // the phone, while it reads it as it comes
    let inner: ReadableStreamDefaultReader<Uint8Array> | null = null;
    let stopped = false; // somebody pressed Stop
    let put = Date.now(); // when it was last put away
    let busy: Promise<boolean> | null = null;
    const stop = (): void => {
      stopped = true;
      void inner?.cancel().catch(() => undefined); // the step stops the AI, writes down what it cost and frees its place
    };
    /** Puts it away. True when that worked, and when there is nothing left to put it in. Never throws. */
    const save = async (state: string): Promise<boolean> => {
      try {
        // The database cannot hold the letter 0, and a page has no use for one.
        const { data, error } = await db.from('builds').update({ text: text.slice(0, LONGEST).replace(/\u0000/g, ' '), state, at: new Date().toISOString() }).eq('job', job).select('job');
        if (error) return false;
        put = Date.now();
        if (Array.isArray(data) && !data.length && !stopped) stop();
        return true;
      } catch {
        return false;
      }
    };
    const clock = setInterval(() => {
      if (busy || stopped || Date.now() - put < (line.phone ? SELDOM : OFTEN)) return;
      busy = save('writing').finally(() => (busy = null));
    }, 500);
    const end = (): void => (clearInterval(clock), over());

    let res: Response;
    try {
      // A step that our own server began for a phone that is away: the address it comes from is ours, and stands for nobody.
      const ours = req.headers.get('x-chain');
      if (ours && ours === (await markOf(job))) {
        const plain = new Headers(req.headers);
        plain.delete('cf-connecting-ip');
        req = new Request(req.url, { method: 'POST', headers: plain, body: await req.text() });
      }
      res = await step(req);
    } catch (e) {
      end();
      await away();
      throw e;
    }
    // Turned away, or another copy of this function is to be asked: there is nothing to hold, and the same name may come again.
    if (!res.ok || !res.body) {
      end();
      await busy;
      await away();
      return res;
    }
    const from = (inner = res.body.getReader());
    if (stopped) stop();
    const out = new ReadableStream<Uint8Array>({
      start: (c) => void (line.phone = c),
      cancel: () => void (line.phone = null), // the phone went away. The writing does not
    });
    void (async () => {
      const dec = new TextDecoder();
      let whole = true;
      try {
        for (;;) {
          const { value, done } = await from.read();
          if (done) break;
          text += dec.decode(value, { stream: true });
          try {
            line.phone?.enqueue(value);
          } catch {
            line.phone = null;
          }
        }
        text += dec.decode();
      } catch {
        whole = false;
      }
      clearInterval(clock);
      await busy;
      // Put away before the phone is told that it is over: then a line that breaks after the last letter loses nothing.
      const last = whole ? 'done' : 'failed';
      let kept = stopped || (await save(last));
      try {
        // Stopped while somebody still listens (another tab of the same phone pressed Stop): half of it is never handed over as all of it.
        whole && !stopped ? line.phone?.close() : line.phone?.error(new Error('broken'));
      } catch {
        /* it had gone */
      }
      for (let i = 1; i < 4 && !kept && !stopped; i += 1) kept = (await wait(500 * i), await save(last));
      if (kept && !stopped && last === 'done') await after(db, device, fn); // and what comes after it, when the phone has gone (chain.ts)
      if (stopped) await wait(3000); // the step is still writing down what it cost
      over();
    })();
    return new Response(out, { status: res.status, headers: { ...Object.fromEntries(res.headers), 'X-Job': 'held', 'Access-Control-Expose-Headers': 'X-Job' } });
  };
