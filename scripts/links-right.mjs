// Asks Apple whether our app may open links of ours ("Associated Domains" on its identifier), and switches that on if it is not (31 December 2026,
// Julian: "Yes, add the links"). Run by .github/workflows/testflight.yml before the app is signed: without it Apple signs the app and leaves the
// right out. It changes nothing else, and prints no key.
import { sign } from 'node:crypto';

const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 } = process.env;
const ID = 'com.juldeli.everything';
const stop = (why) => {
  console.error(`::error::${why}`);
  process.exit(1);
};
if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_P8) stop('The App Store Connect key is not among the secrets');
const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = `${part({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' })}.${part({ iss: ASC_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const pass = `${head}.${sign('sha256', Buffer.from(head), { key: ASC_KEY_P8, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
async function ask(path, body) {
  const r = await fetch(`https://api.appstoreconnect.apple.com/v1/${path}`, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${pass}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) stop(`Apple said no (${r.status}): ${(j.errors || []).map((e) => `${e.code}, ${e.title}`).join('; ')}`);
  return j.data;
}
const ours = (await ask(`bundleIds?filter[identifier]=${ID}&limit=50`)).find((b) => b.attributes.identifier === ID);
if (!ours) stop('The identifier of the app is not there');
const has = async () => (await ask(`bundleIds/${ours.id}/bundleIdCapabilities`)).some((c) => c.attributes.capabilityType === 'ASSOCIATED_DOMAINS');
if (await has()) console.log('Links: the app may already open them.');
else {
  await ask('bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: 'ASSOCIATED_DOMAINS' }, relationships: { bundleId: { data: { type: 'bundleIds', id: ours.id } } } } });
  if (!(await has())) stop('Links could not be switched on for the app');
  console.log('Links: switched on for the app.');
}
