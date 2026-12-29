// The seal test's own place at Apple (24 December 2026): an app apart from Everything, so that it never opens on somebody's own apps. Run by
// .github/workflows/sealtest.yml, with the App Store Connect key from this repository's secrets. This repository is public and so is what a
// run says: no key, no name, no address and no id is ever printed.
//
//   node scripts/seal-apple.mjs id       the identifier com.juldeli.sealtest, made if it is not there (needed before the app can be)
//   node scripts/seal-apple.mjs there    whether the app has been made in App Store Connect: only a person can make one
//   node scripts/seal-apple.mjs group    a group of the seal test's own, with the people who test Everything inside the team
//   node scripts/seal-apple.mjs look     what Apple shows now: each build's state, whether the group has it, how far each tester got. Only reads
import { sign } from 'node:crypto';

const ID = 'com.juldeli.sealtest';
const MAIN = 'com.juldeli.everything';
const { ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 } = process.env;
const stop = (why) => {
  console.error(`::error::${why}`);
  process.exit(1);
};
if (!ASC_KEY_ID || !ASC_ISSUER_ID || !ASC_KEY_P8) stop('The App Store Connect key is not among the secrets');

const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = `${part({ alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT' })}.${part({ iss: ASC_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' })}`;
const pass = `${head}.${sign('sha256', Buffer.from(head), { key: ASC_KEY_P8, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;

/** Asks Apple. When it says no, only its own code and title are shown: the detail can hold a name. */
async function ask(path, body) {
  const r = await fetch(`https://api.appstoreconnect.apple.com/v1/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${pass}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body && JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  // What was asked is said without the ids in it.
  if (!r.ok) stop(`Apple said no (${r.status}) to ${body ? 'making' : 'reading'} ${path.split('?')[0].replace(/\/[^/]+(?=\/)/, '')}: ${(j.errors || []).map((e) => `${e.code}, ${e.title}`).join('; ')}`);
  return j.data;
}
/** The filter finds what starts with it as well, so the whole of it is held against what comes back. */
const appOf = async (bundle) => (await ask(`apps?filter[bundleId]=${bundle}&limit=50`)).find((a) => a.attributes.bundleId === bundle);
const inside = async (app) => (await ask(`apps/${app.id}/betaGroups?limit=50`)).filter((g) => g.attributes.isInternalGroup);

const job = process.argv[2];
if (job === 'id') {
  const had = (await ask(`bundleIds?filter[identifier]=${ID}&limit=50`)).some((b) => b.attributes.identifier === ID);
  if (!had) await ask('bundleIds', { data: { type: 'bundleIds', attributes: { identifier: ID, name: 'Everything Seal Test', platform: 'IOS' } } });
  console.log(had ? `${ID} was there already.` : `${ID} is there now.`);
} else if (job === 'there') {
  if (!(await appOf(ID))) stop(`There is no app for ${ID} yet: App Store Connect, Apps, +, New App`);
  console.log('The app is there.');
} else if (job === 'group') {
  const [seal, main] = [await appOf(ID), await appOf(MAIN)];
  if (!seal || !main) stop('One of the two apps is not there');
  // Whoever is in a group inside the team for Everything, and nobody else. Somebody from outside can never be in one.
  // A tester belongs to one app, so for this one they are made anew from their address (25 December 2026: handing over the tester of Everything
  // was turned down). The address goes to Apple, where it came from, and nowhere else.
  const people = new Map();
  for (const g of await inside(main)) for (const t of await ask(`betaGroups/${g.id}/betaTesters?limit=100`)) if (t.attributes.email) people.set(t.attributes.email.toLowerCase(), t.attributes);
  if (!people.size) stop('Nobody tests Everything inside the team');
  const [had] = await inside(seal);
  const group = had || (await ask('betaGroups', { data: { type: 'betaGroups', attributes: { name: 'Seal test', isInternalGroup: true, hasAccessToAllBuilds: true }, relationships: { app: { data: { type: 'apps', id: seal.id } } } } }));
  const already = new Set((await ask(`betaGroups/${group.id}/betaTesters?limit=100`)).map((t) => (t.attributes.email || '').toLowerCase()));
  const missing = [...people.values()].filter((t) => !already.has(t.email.toLowerCase()));
  for (const { email, firstName, lastName } of missing)
    await ask('betaTesters', { data: { type: 'betaTesters', attributes: { email, firstName, lastName }, relationships: { betaGroups: { data: [{ type: 'betaGroups', id: group.id }] } } } });
  console.log(`In the group: ${people.size}, ${missing.length} of them new.`);
} else if (job === 'look') {
  // 25 December 2026: Julian had nothing in TestFlight although the upload and the group had both gone well.
  for (const [name, app] of [['Seal test', await appOf(ID)], ['Everything', await appOf(MAIN)]]) {
    if (!app) stop(`${name} is not there`);
    console.log(name);
    for (const b of (await ask(`builds?filter[app]=${app.id}&sort=-uploadedDate&limit=3`)) || []) {
      const { version, processingState, expired, usesNonExemptEncryption, uploadedDate, buildAudienceType } = b.attributes;
      const beta = (await ask(`builds/${b.id}/buildBetaDetail`)).attributes;
      console.log(`  build ${version}, sent ${uploadedDate}: ${processingState}, inside the team ${beta.internalBuildState}, people outside ${beta.externalBuildState}, expired ${expired}, encryption ${usesNonExemptEncryption}, for ${buildAudienceType}`);
    }
    for (const g of await inside(app)) {
      const has = await ask(`betaGroups/${g.id}/builds?limit=5`);
      const who = await ask(`betaGroups/${g.id}/betaTesters?limit=100`);
      console.log(`  a group inside the team: every build ${g.attributes.hasAccessToAllBuilds}, builds ${has.map((b) => b.attributes.version).join(', ') || 'none'}, testers ${who.map((t) => `${t.attributes.state} by ${t.attributes.inviteType}`).join(', ') || 'none'}`);
    }
    // People outside (28 December 2026): whether each group has a build, and whether its public link is on. A link's address is never shown.
    for (const g of (await ask(`apps/${app.id}/betaGroups?limit=50`)).filter((x) => !x.attributes.isInternalGroup)) {
      const has = await ask(`betaGroups/${g.id}/builds?limit=5`);
      // Only the newest three are listed above, and the one Apple looks at may be older.
      for (const b of has) console.log(`  Apple on build ${b.attributes.version}: ${(await ask(`builds/${b.id}/buildBetaDetail`)).attributes.externalBuildState}`);
      const who = await ask(`betaGroups/${g.id}/betaTesters?limit=100`);
      console.log(`  a group outside: builds ${has.map((b) => b.attributes.version).join(', ') || 'none'}, ${who.length} testers, public link ${g.attributes.publicLinkEnabled ? 'ON' : 'off'}`);
    }
  }
} else stop('Say which: id, there, group or look');
