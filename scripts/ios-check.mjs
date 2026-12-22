// Nothing hidden in the iPhone app (22 December 2026). Apple turns down an app with hidden or dormant features (its rules
// 2.3.1 and 2.5.19), and its upload machine turns down one with no privacy manifest, or one it cannot read.
//
// This builds the iPhone app's pages the way the cloud build does (VITE_NATIVE=1, vite.config.ts), into a folder of its
// own, looks at what came out, and fails, naming the file, when it finds:
//   - a switch read from an address, or kept for the tab. src/config.ts (LINK) is the one way in, and is not in this app
//   - words or keys that are only for testing: pretend buying, look links, the private preview
//   - a test page, something only the web link uses, or a file it does not know
//   - a script or a style that comes from another site, at once or later
//   - no privacy manifest, one Apple would not accept, or one that is not in the app target of the Xcode project
//   - a permission text for something the app does not do, background location, or one that is missing
//   - a native lock that is gone (ios/App/App/Bridge.swift), Capacitor without its fix of August 2026, a build that would
//     load the app from an address, or a plug-in that swaps its code after Apple has seen it
//   - code, on the phone or on the server, that asks who is looking: a language, a country, a test shop, a reviewer
//
//   npm run check:ios    (a few seconds; npm run build:ios runs it too)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { SourceMap } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const problems = [];

/* ---------- what the app may hold ---------- */

// Every file the built app may hold. A file that is new in public/ comes into the iPhone app by itself, so it is added
// here on purpose, or to WEB_ONLY in vite.config.ts if the iPhone app should not have it.
const KNOWN = [/^index\.html$/, /^(assets|fonts|gallery|kit3d)\/[^/]+$/, /^icon(-\d+)?\.(png|svg)$/, /^(privacy|support)\.html$/];
const NEVER = {
  'try.html': 'a test page',
  'looks.html': 'a test page',
  'sw.js': 'only for the web link',
  'manifest.webmanifest': 'only for the web link',
  'manifest-ios.webmanifest': 'only for the web link',
};

// What exists only for testing: words on screen, and the names things are kept under. None of it may be anywhere in the app.
// A switch that goes through LINK can still leave the screen it opens in the app, shut (src/config.ts says why), and this
// check cannot see that by itself: when a new switch has words or a key of its own, add them here.
const TEST_WORDS = ['Test only, nothing is charged', 'End the test plan', 'Test plan ended', 'Stay for half price', 'A test app', 'functions/v1/app-spike', 'Private preview'];
// The screen recorder is a file of its own on the web link (src/lib/track.ts). Nothing records the screen in this app.
const NO_FILE = /posthog-recorder/;
const TEST_KEYS = ['plan-demo', 'plan-demo-edits:', 'pay-demo', 'pay-demo-first', 'pay-v', 'runup', 'ask-each'];

// What our own code (not a library's) must not do in this app. `names` picks out what is being read, for the message.
const near = /\.(?:get|has|says|kept)\(["'`]([\w-]{1,20})["'`]|\[\?&\]([\w-]{1,20})=/g;
const OURS = [
  { re: /\blocation\.search\b|\.searchParams\b|\bdocument\.(?:URL|documentURI)\b|\bnew URL\((?:window\.|document\.)?location\b/g, say: 'reads the address', names: near },
  { re: /\bsessionStorage\b(?:\.\w+\(\s*["'`]([\w-]+))?/g, say: 'keeps a switch for the tab' },
  // vite.config.ts hands this app an empty address, so a switch that did not go through LINK shows up as one of these.
  { re: /\bnew URLSearchParams\((?:""|''|``)\)|\/\[\?&\]\w+=/g, say: 'reads the address without going through LINK (src/config.ts)', names: near },
];

// Every address written in the app's code. A new one is added here on purpose: an app's lookups go through our own server
// (src/lib/net.ts), so no source of theirs may be here (row 1.8 of tests/launch.md).
const HOSTS = [
  /^wzlxbzkpatcvcgdozpmt\.supabase\.co$/, // our server
  /^(eu\.i|us\.i|us|app|www)?\.?posthog\.com$/, // the tracking library's own names; ours is eu.i (src/config.ts)
  /^juldeli\.github\.io$/, // the privacy and help pages
  /^(www|apps)\.apple\.com$/, /^www\.anthropic\.com$/, // pages a person can open
  /^(www\.)?(w3|schema|json-schema|example)\.org$/, /^react\.dev$/, /^sentry\.io$/, /^yandex\.com$/, // names inside libraries, never opened
];

// A script or a style from another site. React makes script tags too, but only ones the app's own pages ask for.
const FOREIGN = [
  { re: /\b(?:import|importScripts|Worker|SharedWorker)\(\s*["'`](?:https?:)?\/\//g, say: 'loads code from another site' },
  { re: /https?:\/\/[^\s"'`<>\\]+\.m?js\b/g, say: 'holds the address of a script on another site' },
  { re: /createElement(?:NS)?\([^)]{0,60}["'`]script["'`]/g, say: 'can add a script to the page', not: /^node_modules\/react-dom\// },
  { re: /__PosthogExtensions__\.loadExternalDependency\s*=/g, say: 'can fetch scripts from the tracking company (vite.config.ts names the build that cannot)' },
];
const FOREIGN_TAG = /<(?:script\b[^>]*\bsrc|link\b(?=[^>]*\brel=["']?(?:stylesheet|preload|modulepreload))[^>]*\bhref)\s*=\s*["']?(?:https?:)?\/\/[^"'\s>]*/gi;

/* ---------- the built app ---------- */

/** Which of our files, and which line of it, a place in a built file was written in. */
function whereFrom(chunk, out) {
  const map = chunk.map ? new SourceMap(chunk.map) : null;
  const starts = [0];
  for (let i = chunk.code.indexOf('\n'); i >= 0; i = chunk.code.indexOf('\n', i + 1)) starts.push(i + 1);
  return (at) => {
    let line = 0;
    while (line + 1 < starts.length && starts[line + 1] <= at) line++;
    const e = map?.findEntry(line, at - starts[line]);
    if (!e?.originalSource) return { file: '', line: 0 };
    const file = relative(root, resolve(out, dirname(chunk.fileName), e.originalSource.split('?')[0]));
    return { file: file.replace(/^.*\/(?=node_modules\/)/, ''), line: e.originalLine + 1 };
  };
}

function lookAt(name, chunk, out) {
  const from = whereFrom(chunk, out);
  const found = new Map(); // one line for each file and fault, however often it does it
  const add = (at, say, what = '') => {
    const w = from(at);
    const key = (w.file || name) + '\n' + say;
    const f = found.get(key) || { file: w.file || name, built: name, say, lines: new Set(), what: new Set() };
    if (w.line) f.lines.add(w.line);
    for (const x of [what].flat()) if (x) f.what.add(x);
    found.set(key, f);
  };
  for (const r of OURS)
    for (const m of chunk.code.matchAll(r.re)) {
      const { file } = from(m.index);
      if (file.startsWith('node_modules/')) continue;
      // Putting the address back as it was (main.tsx) reads nothing from it.
      if (/location\.pathname\s*\+\s*$/.test(chunk.code.slice(Math.max(0, m.index - 40), m.index))) continue;
      // Which switch: the names read nearby, in the same file of ours.
      const at = Math.max(0, m.index - 160);
      const names = r.names ? [...chunk.code.slice(at, m.index + 420).matchAll(r.names)].filter((n) => from(at + n.index).file === file).map((n) => `?${n[1] || n[2]}=`) : m[1] ? [`"${m[1]}"`] : [];
      add(m.index, r.say, names);
    }
  const test = 'holds something only for testing';
  for (const w of TEST_WORDS) for (let i = chunk.code.indexOf(w); i >= 0; i = chunk.code.indexOf(w, i + 1)) add(i, test, `"${w}"`);
  for (const m of chunk.code.matchAll(/["'`]([a-z][a-z:-]{2,30})["'`]/g)) if (TEST_KEYS.includes(m[1])) add(m.index, test, `"${m[1]}"`);
  for (const r of FOREIGN) for (const m of chunk.code.matchAll(r.re)) if (!r.not?.test(from(m.index).file)) add(m.index, r.say, m[0].slice(0, 60));
  for (const m of chunk.code.matchAll(FOREIGN_TAG)) add(m.index, 'has a script or a style from another site', m[0].slice(0, 80));
  for (const m of chunk.code.matchAll(/\bhttps?:\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})/gi)) if (!HOSTS.some((h) => h.test(m[1].toLowerCase()))) add(m.index, 'holds an address this check does not know (HOSTS, in scripts/ios-check.mjs)', m[0].slice(0, 60));
  for (const f of found.values()) {
    const lines = [...f.lines].sort((a, b) => a - b).slice(0, 6).join(', ');
    const said = `${f.file}${lines ? ':' + lines : ''}${f.file === f.built ? '' : ` (in ${f.built})`} ${f.say}${f.what.size ? ': ' + [...f.what].join(', ') : ''}`;
    problems.push(said);
  }
}

const files = (dir, at = '') => readdirSync(join(dir, at), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? files(dir, join(at, d.name)) : [join(at, d.name)]));

async function theApp() {
  process.env.VITE_NATIVE = '1';
  delete process.env.VITE_PREVIEW;
  delete process.env.SINGLE;
  const out = mkdtempSync(join(tmpdir(), 'ios-check-'));
  try {
    const made = await build({ root, logLevel: 'error', build: { outDir: out, emptyOutDir: true, sourcemap: 'hidden' } });
    const chunks = [made].flat().flatMap((o) => o.output).filter((o) => o.type === 'chunk');
    const all = files(out).filter((f) => !f.endsWith('.map'));
    for (const f of all) {
      if (NEVER[f]) problems.push(`${f} is in the iPhone app: ${NEVER[f]}`);
      else if (NO_FILE.test(f)) problems.push(`${f} is in the iPhone app: nothing may record the screen there`);
      else if (!KNOWN.some((k) => k.test(f))) problems.push(`${f} is in the iPhone app, and this check does not know it (KNOWN, in scripts/ios-check.mjs)`);
    }
    for (const c of chunks) lookAt(c.fileName, c, out);
    for (const f of all.filter((x) => x.endsWith('.html') && !NEVER[x])) {
      const code = readFileSync(join(out, f), 'utf8');
      lookAt(f, { code }, out);
      for (const m of code.matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)\s*=\s*"(?![a-z][a-z0-9+.-]*:|\/\/|#)([^"?#]+)/gi)) if (!existsSync(join(out, m[1]))) problems.push(`${f} asks for ${m[1]}, which is not in the iPhone app`);
    }
    return { files: all.length, chunks: chunks.length };
  } finally {
    if (out.startsWith(join(tmpdir(), 'ios-check-'))) rmSync(out, { recursive: true, force: true });
  }
}

/* ---------- the privacy manifest ---------- */

const MANIFEST = 'ios/App/App/PrivacyInfo.xcprivacy';
const PROJECT = 'ios/App/App.xcodeproj/project.pbxproj';
// The only values Apple takes (its pages on NSPrivacyCollectedDataType, ...Purposes and NSPrivacyAccessedAPIType, read on 22
// December 2026). Anything else, or a key left out, and the upload is turned down.
const DATA = 'Name EmailAddress PhoneNumber PhysicalAddress OtherUserContactInfo Health Fitness PaymentInfo CreditInfo OtherFinancialInfo PreciseLocation CoarseLocation SensitiveInfo Contacts EmailsOrTextMessages PhotosorVideos AudioData GameplayContent CustomerSupport OtherUserContent BrowsingHistory SearchHistory UserID DeviceID PurchaseHistory ProductInteraction AdvertisingData OtherUsageData CrashData PerformanceData OtherDiagnosticData EnvironmentScanning Hands Head OtherDataTypes'.split(' ');
const WHY = 'ThirdPartyAdvertising DeveloperAdvertising Analytics ProductPersonalization AppFunctionality Other'.split(' ');
const REASONS = {
  FileTimestamp: ['DDA9.1', 'C617.1', '3B52.1', '0A2A.1'],
  SystemBootTime: ['35F9.1', '8FFB.1', '3D61.1'],
  DiskSpace: ['85F4.1', 'E174.1', '7D9E.1', 'B728.1'],
  ActiveKeyboards: ['3EC4.1', '54BD.1'],
  UserDefaults: ['CA92.1', '1C8F.1', 'C56D.1', 'AC6B.1'],
};
// Calls we know the app makes and must give a reason for. The file plug-in (and the Swift library under it) reads when a file
// was made and changed, ships no manifest of its own, and asks for C617.1 in its README: files inside the app's own space.
const NEEDS = { '@capacitor/filesystem': 'FileTimestamp' };

function theManifest() {
  const bad = (t) => problems.push(`${MANIFEST} ${t}`);
  if (!existsSync(join(root, MANIFEST))) return void bad('is missing: Apple turns the upload down without it');
  let m;
  try {
    m = JSON.parse(execFileSync('python3', ['-I', '-c', 'import json,plistlib,sys; print(json.dumps(plistlib.load(open(sys.argv[1], "rb"))))', join(root, MANIFEST)], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  } catch (e) {
    return void bad(`cannot be read: ${String(e.stderr || e.message).trim().split('\n').pop()}`);
  }
  const T = 'NSPrivacyCollectedDataType';
  const A = 'NSPrivacyAccessedAPIType';
  const list = (k) => (Array.isArray(m[k]) ? m[k] : (bad(`has no list called ${k}`), []));
  if (m.NSPrivacyTracking !== false) bad('must say NSPrivacyTracking is false: nothing here tracks people');
  // Left out altogether: uploads with an empty list have been turned down.
  if ('NSPrivacyTrackingDomains' in m) bad('has a list of tracking domains, and there are none');
  const types = list(T + 's');
  if (!types.length) bad('says no data is collected, and some is');
  const seen = new Set();
  for (const e of types) {
    const name = String(e[T] || '').replace(T, '');
    if (!String(e[T] || '').startsWith(T) || !DATA.includes(name)) bad(`has a data type Apple does not know: ${e[T]}`);
    if (seen.has(name)) bad(`says ${name} twice`);
    seen.add(name);
    if (typeof e[T + 'Linked'] !== 'boolean' || e[T + 'Tracking'] !== false) bad(`must say whether ${name} is linked to the person, and that it is not used to track them`);
    const why = e[T + 'Purposes'];
    if (!Array.isArray(why) || !why.length || why.some((w) => !WHY.includes(String(w).replace(T + 'Purpose', '')))) bad(`gives no purpose Apple knows for ${name}`);
  }
  const given = {};
  for (const e of list(A + 's')) {
    const kind = String(e[A] || '').replace('NSPrivacyAccessedAPICategory', '');
    const why = e[A + 'Reasons'];
    if (!REASONS[kind] || !Array.isArray(why) || !why.length || why.some((w) => !REASONS[kind].includes(w))) bad(`has a reason Apple does not know: ${e[A]} ${JSON.stringify(why)}`);
    given[kind] = why;
  }
  const uses = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies || {};
  for (const [plugin, kind] of Object.entries(NEEDS)) if (uses[plugin] && !given[kind]) bad(`gives no reason for ${kind}, which ${plugin} needs`);
  return types.length;
}

/** Is the manifest in the app target's resources (so that it ends up inside the app)? */
function theProject() {
  const p = readFileSync(join(root, PROJECT), 'utf8');
  const one = (re, from = p) => re.exec(from)?.[1];
  const ref = one(/^\t\t([0-9A-F]{24}) \/\*[^*]*\*\/ = \{isa = PBXFileReference;[^}]*\bpath = PrivacyInfo\.xcprivacy;/m);
  const file = ref && one(new RegExp(`^\\t\\t([0-9A-F]{24}) /\\*[^*]*\\*/ = \\{isa = PBXBuildFile; fileRef = ${ref}\\b`, 'm'));
  const app = one(/\/\* Begin PBXNativeTarget section \*\/([\s\S]*?)\/\* End PBXNativeTarget section \*\//) || '';
  const phase = one(/([0-9A-F]{24}) \/\* Resources \*\//, app);
  const inPhase = phase && one(new RegExp(`${phase} /\\* Resources \\*/ = \\{([\\s\\S]*?)\\n\\t\\t\\};`));
  const groups = one(/\/\* Begin PBXGroup section \*\/([\s\S]*?)\/\* End PBXGroup section \*\//) || '';
  if (!ref || !groups.includes(ref)) problems.push(`${PROJECT} does not know PrivacyInfo.xcprivacy, so Xcode leaves it out`);
  else if (!file || !inPhase?.includes(file)) problems.push(`${PROJECT} does not copy PrivacyInfo.xcprivacy into the app (the app target's Resources)`);
}

/* ---------- what the iPhone app asks for, and its own locks ---------- */

const PLIST = 'ios/App/App/Info.plist';
const PLUTIL = (file) => JSON.parse(execFileSync('python3', ['-I', '-c', 'import json,plistlib,sys; print(json.dumps(plistlib.load(open(sys.argv[1], "rb"))))', file], { encoding: 'utf8' }));
// Every permission text the app has, and none it does not use (Apple's rules 5.1.1 and 2.5.4).
const ASKS = ['NSCameraUsageDescription', 'NSLocationWhenInUseUsageDescription', 'NSPhotoLibraryUsageDescription'];

function thePhone() {
  const p = PLUTIL(join(root, PLIST));
  const bad = (t) => problems.push(`${PLIST} ${t}`);
  for (const k of Object.keys(p)) if (/UsageDescription$/.test(k) && !ASKS.includes(k)) bad(`asks for something the app does not do: ${k}`);
  for (const k of ASKS) if (!p[k]) bad(`has no words for ${k}`);
  if (p.UIBackgroundModes) bad(`runs in the background (${p.UIBackgroundModes}), and nothing here needs to`);
  if (p.NSAppTransportSecurity) bad('loosens the rule that everything goes over https');

  // The locks a page cannot give itself. tests/ios/escape.html tries them; this only stops one being taken out unseen.
  const swift = readFileSync(join(root, 'ios/App/App/Bridge.swift'), 'utf8');
  const locks = { 'only our own page may talk to the phone': /guard message\.frameInfo\.isMainFrame else \{ return \}/, 'a frame goes to no address': /override func shouldOverrideLoad/, 'no live camera or microphone': /requestMediaCapturePermissionFor[\s\S]{0,400}?decisionHandler\(\.deny\)/ };
  for (const [what, re] of Object.entries(locks)) if (!re.test(swift)) problems.push(`ios/App/App/Bridge.swift has lost a lock: ${what}`);
  if (!/EverythingViewController\(\)/.test(readFileSync(join(root, 'ios/App/App/CapacitorView.swift'), 'utf8'))) problems.push('ios/App/App/CapacitorView.swift does not open our own web view, so none of its locks are on');

  // CVE-2026-103922: a frame could have the shell fetch any address for it. Fixed by a check that carries this name.
  const cap = join(root, 'node_modules/@capacitor/ios/Sources/Capacitor');
  const fixed = existsSync(cap) && files(cap).some((f) => f.endsWith('.swift') && readFileSync(join(cap, f), 'utf8').includes('httpInterceptorStartIdentifier'));
  if (!fixed) problems.push('node_modules/@capacitor/ios has no fix for CVE-2026-103922 (it should name httpInterceptorStartIdentifier): update Capacitor');

  const config = readFileSync(join(root, 'capacitor.config.ts'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  if (/\bserver\s*:/.test(config)) problems.push('capacitor.config.ts loads the app from an address: what Apple saw could be swapped for something else');
  if (!/CapacitorHttp:\s*\{\s*(?:disabled:\s*true|enabled:\s*false)/.test(config)) problems.push('capacitor.config.ts leaves CapacitorHttp on');
  const uses = Object.keys(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies || {});
  for (const u of uses) if (/live-?update|code-?push|capgo|appflow|capawesome.*update/i.test(u)) problems.push(`${u} swaps the app's code after Apple has seen it`);
}

/* ---------- the same for everybody (row 10.3 of tests/launch.md) ---------- */

// Nothing may behave differently for Apple, a reviewer, a country or a test shop. So no code of ours, on the phone, in the
// shell or on the server, may ask any of these; a new one is added to KNOWN_WHY with the reason, or it is a fault.
const WHO = [
  { re: /navigator\.(?:languages?|userLanguage)\b/g, say: 'asks which language the phone is in' },
  { re: /navigator\.(?:userAgent|platform|vendor|userAgentData)\b/g, say: 'asks what kind of phone or browser this is' },
  { re: /resolvedOptions\(\)|\bIntl\.Locale\b|\bLocale\.current\b|\bTimeZone\.current\b|\bNSLocale\b/g, say: 'asks where the phone is set to' },
  { re: /storefront|countryCode|cf-ipcountry|x-vercel-ip|x-country|accept-language|geoip(?!_disable)|ip-?country/gi, say: 'asks which country this is' },
  { re: /appStoreReceipt|sandboxReceipt|isTestFlight|testflight|environment\s*===?\s*["'`]sandbox|isSandbox/gi, say: 'asks whether this is a test shop or a test copy' },
  { re: /\b(?:is|for|if|when)?_?(?:apple)?_?review(?:er|ing)?(?:mode|_mode|Mode)\b|\bdemo_?account\b|\b17\.\d+\.\d+\.\d+\b/gi, say: 'looks for a reviewer' },
];
const KNOWN_WHY = {
  'src/lib/dictate.ts': /navigator\.language/, // speech is turned into words in the language they speak
  'src/lib/say.ts': /navigator\.language/, // and read out in it
  'src/lib/util.ts': /navigator\.(?:userAgent|platform)/, // the web link: how to put it on a home screen, iPhone or not
  'src/pieces/Brief.tsx': /countryCode/, // a town somebody typed is looked for in one country (the place's, not the person's)
  'supabase/functions/net/index.ts': /countryCode/, // the same
};
const LIVE = ['make', 'ai', 'net', 'keep', 'report', '_shared']; // the functions real people reach
function theSame() {
  const all = [
    ...files(join(root, 'src')).map((f) => 'src/' + f),
    ...LIVE.flatMap((d) => (existsSync(join(root, 'supabase/functions', d)) ? files(join(root, 'supabase/functions', d)).map((f) => `supabase/functions/${d}/${f}`) : [])),
    ...readdirSync(join(root, 'ios/App/App')).filter((f) => f.endsWith('.swift')).map((f) => 'ios/App/App/' + f),
  ].filter((f) => /\.(?:tsx?|m?js|swift)$/.test(f));
  for (const f of all) {
    const text = readFileSync(join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' ')).replace(/(^|[^:"'`])\/\/.*$/gm, '$1');
    for (const w of WHO)
      for (const m of text.matchAll(w.re)) {
        if (KNOWN_WHY[f]?.test(m[0])) continue;
        problems.push(`${f}:${text.slice(0, m.index).split('\n').length} ${w.say} ("${m[0]}"): nothing may behave differently for Apple, a country or a test shop`);
      }
  }
  return all.length;
}

const types = theManifest();
theProject();
thePhone();
const same = theSame();
const app = await theApp();

if (problems.length) {
  console.log(`The iPhone app holds things it should not, or lacks what it needs:\n  ${problems.join('\n  ')}\n${problems.length} problem${problems.length === 1 ? '' : 's'}.`);
  process.exit(1);
}
console.log(`iPhone app: nothing hidden (${app.files} files, ${app.chunks} of them code). Privacy manifest: in the app, ${types} kinds of data, no tracking. ${ASKS.length} permission texts, no background, the locks and Capacitor's fix are in. ${same} files of code, on the phone and the server, and none asks who is looking.`);
