// The block list (22 December 2026, the Apple approval order: there was no way to stop one phone, or to switch off one
// app that is already on people's phones). One row of settings, key "blocked", changed without a deploy:
//
//   {"devices": [], "codes": [], "models": [], "pages": []}
//
//  - devices, codes: a phone's random name, a link code. The gates of make, ai and net turn them away with why "blocked".
//  - models: ready-made apps by name ("fasting", src/lib/models.ts), for every phone.
//  - pages: apps the AI wrote, each by the hash of its page (pageHash, below).
// Phones are sent models and pages with the ping they make at every start (functions/ai), and refuse to open those. The
// lists of devices and codes are never sent to anyone. A missing or broken row blocks nothing.
//
// Plain code, with no network and no Deno, so the phone can use the same two functions (as it does make/names.ts).

export type Blocked = { devices: string[]; codes: string[]; models: string[]; pages: string[] };

/** The row as it was read, made safe: only lists of short names count. */
export function blockedOf(value: unknown): Blocked {
  const o = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  const list = (v: unknown, good: RegExp): string[] => {
    const all = Array.isArray(v) ? v : typeof v === 'string' ? [v] : [];
    return [...new Set(all.map((x) => String(x).trim()).filter((x) => good.test(x)))];
  };
  const name = /^[A-Za-z0-9_-]{1,40}$/;
  return {
    devices: list(o.devices, name),
    codes: list(o.codes, name),
    models: list(o.models, name),
    pages: list(o.pages, /^[0-9a-f]{64}$/i).map((x) => x.toLowerCase()),
  };
}

export const isBlocked = (b: Blocked, code: string, device: string): boolean => b.codes.includes(code) || (!!device && b.devices.includes(device));

const K = /* the first 32 bits of the fractions of the cube roots of the first 64 primes, as the standard gives them */ (() => {
  const out: number[] = [];
  for (let n = 2; out.length < 64; n += 1) {
    let prime = true;
    for (let d = 2; d * d <= n; d += 1) if (n % d === 0) prime = false;
    if (prime) out.push(Math.floor((Math.cbrt(n) % 1) * 4294967296) | 0);
  }
  return out;
})();

/**
 * The name a page is blocked by: SHA-256, in lower-case hex, of the page in UTF-8 as the phone keeps it (appHtml(id), saved
 * under "app:<id>"), with the AI's own name for the app where the person typed one of their own (withoutName in
 * src/lib/keep.ts: theirs never leaves the phone). That is the page a report brings, before the design kit is written in
 * where it says <!--KIT-->, and before the seal, the font, the colour or anything the person saved. Changing the app,
 * giving it another name or switching a part on or off can make another page. In the database, public.page_hash gives the
 * same name for a page from a report or a kept app.
 * Written out here because a phone's own way (crypto.subtle) answers late, and only on some addresses.
 */
export function pageHash(page: string): string {
  const data = new TextEncoder().encode(page);
  const size = ((data.length + 8) >> 6) + 1;
  const w = new Int32Array(size * 16);
  for (let i = 0; i < data.length; i += 1) w[i >> 2] |= data[i] << (24 - (i & 3) * 8);
  w[data.length >> 2] |= 0x80 << (24 - (data.length & 3) * 8);
  w[w.length - 2] = Math.floor(data.length / 536870912);
  w[w.length - 1] = data.length << 3;
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19].map((x) => x | 0);
  const m = new Int32Array(64);
  const turn = (x: number, n: number): number => (x >>> n) | (x << (32 - n));
  for (let at = 0; at < w.length; at += 16) {
    let [a, b, c, d, e, f, g, z] = h;
    for (let i = 0; i < 64; i += 1) {
      if (i < 16) m[i] = w[at + i];
      else {
        const x = m[i - 15];
        const y = m[i - 2];
        m[i] = (m[i - 16] + (turn(x, 7) ^ turn(x, 18) ^ (x >>> 3)) + m[i - 7] + (turn(y, 17) ^ turn(y, 19) ^ (y >>> 10))) | 0;
      }
      const t = (z + (turn(e, 6) ^ turn(e, 11) ^ turn(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + m[i]) | 0;
      const u = ((turn(a, 2) ^ turn(a, 13) ^ turn(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      z = g;
      g = f;
      f = e;
      e = (d + t) | 0;
      d = c;
      c = b;
      b = a;
      a = (t + u) | 0;
    }
    [a, b, c, d, e, f, g, z].forEach((x, i) => (h[i] = (h[i] + x) | 0));
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
