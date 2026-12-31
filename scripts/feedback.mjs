// The screenshots and words that people send from TestFlight, fetched for us (25 December 2026; Julian: "cant you just access alll the screenshots").
// Run by .github/workflows/sealtest.yml ("feedback"), with the App Store Connect key from this repository's secrets. It only reads.
//
// This repository is public, and so is what a run says and keeps. So the addresses of testers are not even asked for, only counts are printed, and
// what comes back is locked with a key made for that one time: only whoever started the run can open it. LOCK is the public half, in base64.
//
//   bash tools/feedback.sh [days]     starts a run, waits, opens what came and puts it in /tmp/feedback
import { createCipheriv, publicEncrypt, randomBytes, sign } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8, LOCK, DAYS } = process.env;
const stop = (why) => {
  console.error(`::error::${why}`);
  process.exit(1);
};
if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_P8) stop('The App Store Connect key is not among the secrets');
if (!LOCK) stop('Nothing to lock the answer with');
const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = `${part({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' })}.${part({ iss: ASC_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const pass = `${head}.${sign('sha256', Buffer.from(head), { key: ASC_KEY_P8, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
async function ask(what, path) {
  const r = await fetch(`https://api.appstoreconnect.apple.com/v1/${path}`, { headers: { Authorization: `Bearer ${pass}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) stop(`Apple said no (${r.status}) to reading ${what}: ${(j.errors || []).map((e) => `${e.code}, ${e.title}`).join('; ')}`);
  return j.data;
}
const out = [];
const app = (await ask('the app', 'apps?filter[bundleId]=com.juldeli.everything&limit=50')).find((a) => a.attributes.bundleId === 'com.juldeli.everything');
if (!app) stop('The app is not there');
// "address": only the number that stands before our app's name at Apple. It is on our website for everybody to read (ios/links), and GitHub will not
// print it, because one of the secrets holds the same number.
if (DAYS === 'address') {
  const ours = (await ask('the name of the app', 'bundleIds?filter[identifier]=com.juldeli.everything&fields[bundleIds]=identifier,seedId&limit=50')).find((b) => b.attributes.identifier === 'com.juldeli.everything');
  out.push({ address: ours?.attributes.seedId || '' });
}
const wanted = 'comment,createdDate,screenshots,deviceModel,osVersion,screenWidthInPoints,screenHeightInPoints';
const all = await ask('the screenshots', `apps/${app.id}/betaFeedbackScreenshotSubmissions?limit=50&sort=-createdDate&fields[betaFeedbackScreenshotSubmissions]=${wanted}`);
const from = DAYS === 'address' ? Infinity : Date.now() - (Number(DAYS) || 3) * 864e5;
let pictures = 0;
for (const s of all.filter((x) => Date.parse(x.attributes.createdDate) > from)) {
  const { screenshots, ...said } = s.attributes;
  const shots = [];
  for (const i of screenshots || []) {
    const r = await fetch(i.url);
    if (r.ok) shots.push({ type: r.headers.get('content-type') || '', data: Buffer.from(await r.arrayBuffer()).toString('base64') });
  }
  pictures += shots.length;
  out.push({ ...said, shots });
}
// Crashes people sent the same way: when, on what, and their words. The report itself stays in App Store Connect.
for (const s of (await ask('the crashes', `apps/${app.id}/betaFeedbackCrashSubmissions?limit=50&sort=-createdDate&fields[betaFeedbackCrashSubmissions]=comment,createdDate,deviceModel,osVersion`)).filter((x) => Date.parse(x.attributes.createdDate) > from)) out.push({ ...s.attributes, crash: true, shots: [] });
const key = randomBytes(32);
const iv = randomBytes(12);
const c = createCipheriv('aes-256-gcm', key, iv);
const body = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
const shut = publicEncrypt({ key: Buffer.from(LOCK, 'base64'), format: 'der', type: 'spki', oaepHash: 'sha256' }, key);
writeFileSync('feedback.bin', Buffer.concat([shut, iv, c.getAuthTag(), body]));
console.log(`${out.length} of ${all.length} sent (crashes among the first number) in the last ${Number(DAYS) || 3} days, with ${pictures} pictures.`);
