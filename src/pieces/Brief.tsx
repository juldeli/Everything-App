// Daily brief: live data on what the person follows, fetched fresh when opened.
// Sources are free public services read straight from the phone for now. When
// the server exists they move there (fetched once, shared by everyone).
import { useCallback, useEffect, useRef, useState } from 'react';
import { PREVIEW } from '../config';
import { NudgeCard } from '../lib/nudge';
import { sfx } from '../lib/sound';
import { useData } from '../lib/tools';
import { track } from '../lib/track';
import { cx, dayKey, fmt } from '../lib/util';
import { LEAGUES } from '../recipe/catalog';
import type { BriefCfg, Tool } from '../recipe/types';
import { I, PagedList, Sheet, Slab, Tabs } from '../ui/kit';

type Sec = BriefCfg['sections'][number];
type Item = { id: string; sec: Sec; kicker: string; title: string; sub?: string; url?: string };
type Cache = { t: number; day: string; items: Item[]; failed: Sec[] };
type Data = { cache?: Cache; city?: { name: string; lat: number; lon: number }; nudged?: boolean };
const D0: Data = {};
const EMOJI: Record<Sec, string> = { weather: '🌦️', news: '🌍', tech: '💻', football: '⚽', markets: '📈', onthisday: '📜' };
const NAME: Record<Sec, string> = { weather: 'Weather', news: 'Headlines', tech: 'Tech', football: 'Football', markets: 'Markets', onthisday: 'On this day' };

async function getJson(url: string): Promise<unknown> {
  const ctl = new AbortController();
  const timer = window.setTimeout(() => ctl.abort(), 12000);
  try {
    const res = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error(`${res.status}`);
    return await res.json();
  } finally {
    window.clearTimeout(timer);
  }
}
type J = Record<string, unknown>;
const obj = (v: unknown): J => (v && typeof v === 'object' ? (v as J) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const num = (v: unknown): number => (typeof v === 'number' ? v : parseFloat(str(v)));
const safeUrl = (u: unknown): string | undefined => (typeof u === 'string' && u.startsWith('https://') ? u : undefined);

const WMO: Record<number, string> = { 0: 'clear', 1: 'mostly clear', 2: 'partly cloudy', 3: 'overcast', 45: 'foggy', 48: 'foggy', 51: 'light drizzle', 53: 'drizzle', 55: 'heavy drizzle', 56: 'freezing drizzle', 57: 'freezing drizzle', 61: 'light rain', 63: 'rain', 65: 'heavy rain', 66: 'freezing rain', 67: 'freezing rain', 71: 'light snow', 73: 'snow', 75: 'heavy snow', 77: 'snow', 80: 'light showers', 81: 'showers', 82: 'heavy showers', 85: 'snow showers', 86: 'snow showers', 95: 'thunderstorms', 96: 'thunderstorms with hail', 99: 'thunderstorms with hail' };

const WIKI = 'https://en.wikipedia.org/w/api.php?action=parse&prop=text&format=json&formatversion=2&origin=*&page=';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** The list items of a Wikipedia page section, as plain text plus the main link. */
async function wikiList(page: string): Promise<{ text: string; url?: string }[]> {
  const j = obj(await getJson(WIKI + encodeURIComponent(page)));
  const doc = new DOMParser().parseFromString(str(obj(j.parse).text), 'text/html');
  const list = Array.from(doc.querySelectorAll('.mw-parser-output > ul')).find((ul) => ul.querySelectorAll(':scope > li').length >= 2);
  if (!list) return [];
  return Array.from(list.querySelectorAll(':scope > li')).map((li) => {
    const a = li.querySelector('b a[href^="/wiki/"]') || li.querySelector('a[href^="/wiki/"]');
    const href = a?.getAttribute('href') || '';
    return {
      text: (li.textContent || '').replace(/\s*\((?:[^()]*\s)?pictured[^()]*\)/gi, '').replace(/\s+/g, ' ').trim(),
      url: href ? 'https://en.m.wikipedia.org' + href : undefined,
    };
  });
}

async function load(sec: Sec, cfg: BriefCfg, city: Data['city']): Promise<{ items: Item[]; city?: Data['city'] }> {
  const n = cfg.count;
  if (sec === 'weather') {
    let c = city && city.lat !== 0 ? city : cfg.city;
    if (!c) return { items: [] };
    if (c.lat === 0 && c.lon === 0) {
      // People here are mostly in the UK, so "Windsor" should mean Berkshire, not Ontario.
      // The worldwide search does not even list the UK one in its top ten, so ask twice:
      // UK places only, and the whole world. Take the UK place unless it is a hamlet and
      // the world's answer is a big city ("New York" is also a village in Lincolnshire).
      const geo = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(c.name.split(',')[0].trim())}&count=1&language=en&format=json`;
      const [gb, world] = await Promise.allSettled([getJson(geo + '&countryCode=GB'), getJson(geo)]);
      const top = (s: PromiseSettledResult<unknown>): J => (s.status === 'fulfilled' ? obj(arr(obj(s.value).results)[0]) : {});
      const has = (r: J): boolean => Number.isFinite(num(r.latitude)) && Number.isFinite(num(r.longitude));
      const uk = top(gb);
      const any = top(world);
      const bigAbroad = has(any) && any.country_code !== 'GB' && (num(any.population) || 0) >= 100000;
      const r = has(uk) && ((num(uk.population) || 0) >= 1000 || !bigAbroad) ? uk : any;
      if (!has(r)) throw new Error('place');
      // Name the country when it is not the UK, so a wrong match is easy to spot.
      const abroad = r.country_code !== 'GB' ? str(r.country) : '';
      c = { name: ((str(r.name) || c.name) + (abroad ? `, ${abroad}` : '')).slice(0, 40), lat: num(r.latitude), lon: num(r.longitude) };
    }
    const j = obj(await getJson(`https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=2`));
    const cur = obj(j.current);
    const daily = obj(j.daily);
    const day = (i: number, word: string): Item => {
      const rain = num(arr(daily.precipitation_probability_max)[i]);
      return {
        id: 'w' + i,
        sec,
        kicker: `Weather, ${c?.name}`,
        title: `${word}: ${Math.round(num(arr(daily.temperature_2m_min)[i]))} to ${Math.round(num(arr(daily.temperature_2m_max)[i]))}°, ${WMO[num(arr(daily.weather_code)[i])] || 'mixed'}`,
        sub: Number.isFinite(rain) ? `${Math.round(rain)}% chance of rain` : undefined,
      };
    };
    const items: Item[] = [
      { id: 'w-now', sec, kicker: `Weather, ${c.name}`, title: `${Math.round(num(cur.temperature_2m))}° and ${WMO[num(cur.weather_code)] || 'mixed'} right now`, sub: `Wind ${Math.round(num(cur.wind_speed_10m))} km/h` },
      day(0, 'Today'),
      day(1, 'Tomorrow'),
    ];
    return { items: items.slice(0, Math.max(2, Math.min(3, n))), city: c };
  }
  if (sec === 'news') {
    const items = (await wikiList('Template:In_the_news')).map((x, i): Item => ({ id: 'n' + i, sec, kicker: 'In the news, from Wikipedia', title: x.text, url: x.url })).filter((x) => x.title.length > 12);
    if (!items.length) throw new Error('empty');
    return { items: items.slice(0, n) };
  }
  if (sec === 'onthisday') {
    const d = new Date();
    const rows = await wikiList(`Wikipedia:Selected_anniversaries/${MONTHS[d.getMonth()]}_${d.getDate()}`);
    const items = rows
      .map((x, i): Item | null => {
        const m = x.text.match(/^(\d{1,4}(?:\s?BC)?)\s[–-]\s(.+)$/);
        return m ? { id: 'o' + i, sec, kicker: `On this day in ${m[1]}`, title: m[2], url: x.url } : null;
      })
      .filter((x): x is Item => !!x);
    if (!items.length) throw new Error('empty');
    return { items: items.slice(0, n) };
  }
  if (sec === 'tech') {
    const j = obj(await getJson(`https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=${n}`));
    const items = arr(j.hits)
      .map((x, i): Item => {
        const o = obj(x);
        return { id: 't' + i, sec, kicker: 'Tech, from Hacker News', title: str(o.title), sub: `${fmt(num(o.points) || 0)} points, ${fmt(num(o.num_comments) || 0)} comments`, url: safeUrl(o.url) || `https://news.ycombinator.com/item?id=${encodeURIComponent(str(o.objectID))}` };
      })
      .filter((x) => x.title);
    if (!items.length) throw new Error('empty');
    return { items: items.slice(0, n) };
  }
  if (sec === 'football') {
    const league = cfg.league || 'eng.1';
    const j = obj(await getJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/${encodeURIComponent(league)}/scoreboard`));
    const name = LEAGUES.find((l) => l.id === league)?.label || 'Football';
    const items = arr(j.events).map((x, i): Item => {
      const e = obj(x);
      const comp = obj(arr(e.competitions)[0]);
      const sides = arr(comp.competitors).map(obj);
      const home = sides.find((s) => s.homeAway === 'home') || sides[0] || {};
      const away = sides.find((s) => s.homeAway === 'away') || sides[1] || {};
      const hn = str(obj(home.team).shortDisplayName) || str(obj(home.team).displayName);
      const an = str(obj(away.team).shortDisplayName) || str(obj(away.team).displayName);
      const st = obj(obj(e.status).type);
      const state = str(st.state);
      const when = new Date(str(e.date));
      const whenText = Number.isNaN(when.getTime()) ? '' : when.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
      return {
        id: 'f' + i,
        sec,
        kicker: name,
        title: state === 'pre' ? `${hn} v ${an}` : `${hn} ${str(home.score)}, ${an} ${str(away.score)}`,
        sub: state === 'pre' ? whenText : state === 'post' ? `Full time, ${whenText}` : str(st.shortDetail) || 'Playing now',
        url: safeUrl(obj(arr(e.links)[0]).href),
      };
    });
    if (!items.length) return { items: [{ id: 'f-none', sec, kicker: name, title: 'No matches listed right now' }] };
    return { items: items.slice(0, Math.max(n, 5)) };
  }
  // markets
  const coins = cfg.coins.filter((c) => !['usd', 'eur'].includes(c));
  const fx = cfg.coins.filter((c) => ['usd', 'eur'].includes(c));
  const items: Item[] = [];
  const jobs: Promise<void>[] = [];
  if (coins.length)
    jobs.push(
      getJson(`https://api.coingecko.com/api/v3/simple/price?ids=${coins.map(encodeURIComponent).join(',')}&vs_currencies=gbp&include_24hr_change=true`).then((j) => {
        for (const c of coins) {
          const o = obj(obj(j)[c]);
          const price = num(o.gbp);
          const ch = num(o.gbp_24h_change);
          if (!Number.isFinite(price)) continue;
          items.push({ id: 'm-' + c, sec, kicker: 'Markets', title: `${c[0].toUpperCase() + c.slice(1)} is £${fmt(price, price < 100 ? 2 : 0)}`, sub: Number.isFinite(ch) ? `${ch >= 0 ? 'Up' : 'Down'} ${Math.abs(ch).toFixed(1)}% in 24 hours` : undefined, url: `https://www.coingecko.com/en/coins/${encodeURIComponent(c)}` });
        }
      }),
    );
  if (fx.length)
    jobs.push(
      getJson(`https://api.frankfurter.dev/v1/latest?base=GBP&symbols=${fx.map((x) => x.toUpperCase()).join(',')}`).then((j) => {
        const rates = obj(obj(j).rates);
        for (const c of fx) {
          const r = num(rates[c.toUpperCase()]);
          if (Number.isFinite(r)) items.push({ id: 'm-' + c, sec, kicker: 'Markets', title: `£1 buys ${c === 'usd' ? '$' : '€'}${r.toFixed(2)}`, sub: `European Central Bank rate, ${str(obj(j).date)}` });
        }
      }),
    );
  const done = await Promise.allSettled(jobs);
  if (!items.length && done.some((d) => d.status === 'rejected')) throw new Error('markets');
  return { items };
}

const SAMPLE = (cfg: BriefCfg): Item[] => cfg.sections.map((sec, i) => ({ id: 's' + i, sec, kicker: `Sample, not real ${NAME[sec].toLowerCase()}`, title: `Live ${NAME[sec].toLowerCase()} shows here on the real link`, sub: 'This private preview cannot reach other sites.' }));

export function Brief({ tool, cfg }: { tool: Tool; cfg: BriefCfg }) {
  const [data, setData] = useData<Data>(tool.id, D0);
  const [busy, setBusy] = useState(false);
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState<Item | null>(null);
  const [tab, setTab] = useState<string>(cfg.style);
  const started = useRef(false);
  const today = dayKey();
  const cache = data.cache;
  const stale = !cache || cache.day !== today || Date.now() - cache.t > 20 * 60000;

  const refresh = useCallback(async () => {
    if (PREVIEW) {
      setData((d) => ({ ...d, cache: { t: Date.now(), day: dayKey(), items: SAMPLE(cfg), failed: [] } }));
      return;
    }
    setBusy(true);
    const results = await Promise.allSettled(cfg.sections.map((s) => load(s, cfg, data.city)));
    const items: Item[] = [];
    const failed: Sec[] = [];
    let city = data.city;
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') {
        items.push(...r.value.items);
        if (r.value.city) city = r.value.city;
      } else failed.push(cfg.sections[i]);
    });
    setBusy(false);
    setAt(0);
    track('tool_action', { def: tool.def, kind: 'brief', action: 'load', items: items.length, failed: failed.join(',') || null });
    if (!items.length && cache) {
      // Keep the last good brief rather than blank the screen.
      setData((d) => ({ ...d, cache: d.cache ? { ...d.cache, failed } : d.cache }));
      return;
    }
    setData((d) => ({ ...d, city, cache: { t: Date.now(), day: dayKey(), items, failed } }));
  }, [cfg, data.city, cache, setData, tool.def]);

  useEffect(() => {
    if (stale && !started.current) {
      started.current = true;
      void refresh();
    }
  }, [stale, refresh]);

  const items = cache?.items || [];
  const failed = cache?.failed || [];
  const ago = cache ? Math.max(0, Math.round((Date.now() - cache.t) / 60000)) : 0;
  const stamp = cache ? (ago < 1 ? 'Updated just now' : ago < 60 ? `Updated ${ago} min ago` : `Updated ${new Date(cache.t).toLocaleString('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}`) : '';
  const failNote = failed.length ? `Could not reach: ${failed.map((s) => NAME[s].toLowerCase()).join(', ')}.` : '';

  const tabs = (
    <Tabs
      tabs={[
        { id: 'stories', label: 'One at a time', emoji: '👆' },
        { id: 'page', label: 'All on a page', emoji: '📰' },
      ]}
      value={tab}
      onChange={(id) => {
        setTab(id);
        track('tool_tab', { def: tool.def, tab: id });
      }}
    />
  );
  const refreshBtn = (
    <Slab size="sm" disabled={busy} onClick={() => void refresh()}>
      {busy ? 'Loading…' : 'Refresh'}
    </Slab>
  );

  if (!items.length) {
    return (
      <>
        <div className="br-state">
          {busy || (stale && !failed.length) ? (
            <>
              <div className="br-spin" aria-hidden="true" />
              <p className="h2">Getting today’s brief</p>
            </>
          ) : (
            <>
              <p className="h2">Could not load the brief</p>
              <p className="muted">Check your signal, then try again.</p>
              <Slab tone="acc" onClick={() => void refresh()}>
                Try again
              </Slab>
            </>
          )}
        </div>
        {tabs}
      </>
    );
  }

  const link = (it: Item, big?: boolean) =>
    it.url ? (
      <a className={cx('k-slab', big ? 'sz-lg is-acc' : 'sz-sm')} href={it.url} target="_blank" rel="noopener noreferrer" onClick={() => track('tool_action', { def: tool.def, kind: 'brief', action: 'open_link', sec: it.sec })} style={big ? undefined : { alignSelf: 'flex-start' }}>
        Read more
      </a>
    ) : null;

  if (tab === 'stories') {
    const end = at >= items.length;
    const it = items[Math.min(at, items.length - 1)];
    const move = (d: number) => {
      sfx('tap');
      setAt((a) => Math.max(0, Math.min(items.length, a + d)));
    };
    return (
      <>
        <div className="br-segs" aria-hidden="true">
          {items.map((x, i) => (
            <i key={x.id} className={cx(i <= at && 'is-on')} />
          ))}
        </div>
        <div className="br-story">
          <button type="button" className="br-tap l" aria-label="Previous" onClick={() => move(-1)} />
          <button type="button" className="br-tap r" aria-label="Next" onClick={() => move(1)} />
          {end ? (
            <>
              <span className="br-kicker">☕ That is everything</span>
              <h2 className="br-title">You are up to date</h2>
              <p className="br-sub">
                {stamp}. {failNote}
              </p>
              <div style={{ pointerEvents: 'auto' }}>{refreshBtn}</div>
              {!data.nudged && (
                <div style={{ pointerEvents: 'auto' }}>
                  <NudgeCard title={tool.name} at={cfg.nudge} def={tool.def} onDone={() => setData((d) => ({ ...d, nudged: true }))} />
                </div>
              )}
            </>
          ) : (
            <>
              <span className="br-kicker">
                <span aria-hidden="true">{EMOJI[it.sec]}</span> {it.kicker}
              </span>
              <h2 className={cx('br-title', it.title.length > 110 && 'is-long')}>{it.title}</h2>
              {it.sub && <p className="br-sub">{it.sub}</p>}
              {link(it)}
            </>
          )}
        </div>
        <div className="scr-foot" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Slab className="k-icon" aria-label="Previous" sound="none" disabled={at === 0} onClick={() => move(-1)}>
            <I.back />
          </Slab>
          <span className="small muted num">{end ? 'Done' : `${at + 1} of ${items.length}`}</span>
          <Slab className="k-icon" aria-label="Next" sound="none" disabled={end} onClick={() => move(1)}>
            <I.next />
          </Slab>
        </div>
        {tabs}
      </>
    );
  }

  return (
    <>
      <div className="scr-body">
        <div className="row" style={{ justifyContent: 'space-between', paddingBottom: 6, flex: 'none' }}>
          <span className="small muted">
            {stamp}. {failNote}
          </span>
          {refreshBtn}
        </div>
        <PagedList
          items={items}
          rowH={64}
          keyOf={(x) => x.id}
          render={(x) => (
            <button
              type="button"
              className="r-row"
              onClick={() => {
                sfx('tap');
                setOpen(x);
              }}
            >
              <span className="r-thumb">{EMOJI[x.sec]}</span>
              <span className="r-main">
                <span className="r-title" style={{ whiteSpace: 'normal', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: 1.18, fontSize: 15 }}>
                  {x.title}
                </span>
              </span>
            </button>
          )}
        />
        {!data.nudged && <NudgeCard title={tool.name} at={cfg.nudge} def={tool.def} onDone={() => setData((d) => ({ ...d, nudged: true }))} />}
        <div style={{ height: 8, flex: 'none' }} />
      </div>
      {tabs}
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? NAME[open.sec] : ''}>
        {open && (
          <>
            <span className="br-kicker">
              <span aria-hidden="true">{EMOJI[open.sec]}</span> {open.kicker}
            </span>
            <p style={{ fontSize: 21, lineHeight: 1.15, fontWeight: 720 }}>{open.title}</p>
            {open.sub && <p className="muted">{open.sub}</p>}
            {link(open, true)}
          </>
        )}
      </Sheet>
    </>
  );
}
