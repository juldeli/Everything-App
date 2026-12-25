// Builds the self-test (22 December 2026, row 1.10 of tests/launch.md): a test build of the iPhone app that shows a mini app cannot get out
// of its box. tests/ios/selftest.tsx says what it does. Never a release: scripts/ios-check.mjs fails on any of it, and it is only
// ever written outside this folder.
//
//   node scripts/selftest-build.mjs --out=DIR            its pages, to be put in place of the app's in a copy of the built app
//   node scripts/selftest-build.mjs --out=DIR --auto     the same for the cloud, where nobody can tap: it goes on by itself
//   node scripts/selftest-build.mjs --xcode=DIR          a folder to open in Xcode and run on a real iPhone. After npm run build:ios (or
//                                                        npx cap sync ios), which writes the settings the shell reads
//   node scripts/selftest-build.mjs --xcode=DIR --auto   the same folder for TestFlight (.github/workflows/sealtest.yml): it goes on by itself, but
//                                                        for one tap. --out=DIR --auto=phone is its pages alone, for tests/selftest.py
//   node scripts/selftest-build.mjs --out=DIR --open=rules|all    a control for tests/selftest.py, never for a phone: the seal's rules
//                                                        and its lock taken off (rules), and the frame's sandbox too (all). Most of it
//                                                        must then get out, or holding would prove nothing
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const said = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) || '';
const open = said('open');
const xcode = said('xcode') && resolve(said('xcode'));
// For a real iPhone it goes on by itself too, but for one tap: 'phone' (24 December 2026).
const auto = said('auto') === 'phone' || (process.argv.includes('--auto') && xcode) ? 'phone' : process.argv.includes('--auto') ? '1' : '';
const stop = (why) => {
  console.error(why);
  process.exit(1);
};
if (!said('out') && !xcode) stop('Say where: --out=DIR or --xcode=DIR');
if (open && (xcode || !['rules', 'all'].includes(open))) stop('--open is rules or all, and never with --xcode');
/** Never in this folder: what is in it can end up in the app. */
const elsewhere = (dir) => (relative(root, dir).startsWith('..') ? dir : stop(`${dir} is inside the project. Give a folder outside it`));

/** Text changed in one file as it is built. A change that finds nothing to change stops the build, or a control would quietly be the real thing. */
const swap = (file, from, to) => ({
  name: 'open-' + file,
  enforce: 'pre',
  transform(code, id) {
    if (!id.split('?')[0].endsWith(file)) return;
    if (!from.test(code)) throw new Error(`${file} is not as this script knows it: ${from}`);
    return { code: code.replace(from, to), map: null };
  },
});
const control = [
  // The page as the app wrote it: no rules, no lock, nothing taken out.
  swap('/src/lib/seal.ts', /return '<!doctype html>' \+ rules \+[^;]*;/, "return '<!doctype html>' + doc.replace(/^\\s*<!doctype[^>]*>/i, '');"),
  { name: 'open-page', transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/\s*<meta http-equiv="Content-Security-Policy"[^>]*>/, '') } },
  ...(open === 'all' ? [swap('/src/pieces/AppFrame.tsx', / sandbox="allow-scripts allow-forms"/, '')] : []),
];

async function pages(out) {
  process.env.VITE_NATIVE = '1';
  process.env.VITE_SELFTEST = '1';
  process.env.VITE_SELFTEST_AUTO = auto;
  delete process.env.VITE_PREVIEW;
  delete process.env.SINGLE;
  // The iPhone build takes the films out of the folder of pictures (vite.config.ts), and the self-test has no pictures (publicDir is off there):
  // it finds the folder, with nothing in it, and it goes again.
  const posters = { name: 'no-pictures', enforce: 'pre', generateBundle: () => void mkdirSync(join(out, 'posters'), { recursive: true }) };
  await build({ root, logLevel: 'error', plugins: [posters, ...(open ? control : [])], build: { outDir: out, emptyOutDir: true } });
  if (existsSync(join(out, 'posters')) && !readdirSync(join(out, 'posters')).length) rmSync(join(out, 'posters'), { recursive: true });
  if (!readdirSync(join(out, 'assets')).some((f) => f.endsWith('.js') && readFileSync(join(out, 'assets', f), 'utf8').includes('seal-selftest'))) stop('The self-test is not in what was built.');
}

/** The Xcode project with the self-test in it, able to stand by itself: nothing to install, no Terminal. Another app to the phone than Everything
 *  (its own id and name), so that the real app's id is never taken by whoever signs this one, and nothing of the real app's is touched. */
async function forXcode(dir) {
  const settings = join(root, 'ios/App/App/capacitor.config.json');
  if (!existsSync(settings)) stop('ios/App/App/capacitor.config.json is not there yet: run npx cap sync ios first.');
  if (existsSync(dir) && readdirSync(dir).length) stop(`${dir} is not empty`);
  const built = mkdtempSync(join(tmpdir(), 'selftest-'));
  await pages(built);
  mkdirSync(dir, { recursive: true });
  const left = /(^|\/)(build|DerivedData|xcuserdata|\.build|Pods|public|android|dist|\.DS_Store)$/;
  const copy = (from) => cpSync(join(root, from), join(dir, from), { recursive: true, dereference: true, filter: (f) => !left.test(f) });
  copy('ios'); // the link to Capacitor's own code becomes the code itself, so no step on the way can lose it
  for (const [, name] of readFileSync(join(root, 'ios/App/CapApp-SPM/Package.swift'), 'utf8').matchAll(/node_modules\/(@[\w-]+\/[\w-]+)"/g)) copy('node_modules/' + name);
  cpSync(built, join(dir, 'ios/App/App/public'), { recursive: true });
  rmSync(built, { recursive: true, force: true });
  const change = (file, from, to, times) => {
    const text = readFileSync(join(dir, file), 'utf8');
    if (text.split(from).length - 1 !== times) stop(`${file} is not as this script knows it: ${from}`);
    writeFileSync(join(dir, file), text.replaceAll(from, to));
  };
  change('ios/App/App.xcodeproj/project.pbxproj', 'PRODUCT_BUNDLE_IDENTIFIER = com.juldeli.everything;', 'PRODUCT_BUNDLE_IDENTIFIER = com.juldeli.sealtest;', 2);
  change('ios/App/App/Info.plist', '<key>CFBundleDisplayName</key>\n\t<string>Everything</string>', '<key>CFBundleDisplayName</key>\n\t<string>Seal test</string>', 1);
  // A free account may not sign for what App.entitlements asks (our web address, once the links to mini apps are on), and the test needs none of it.
  const project = join(dir, 'ios/App/App.xcodeproj/project.pbxproj');
  writeFileSync(project, readFileSync(project, 'utf8').replace(/^\s*CODE_SIGN_ENTITLEMENTS = [^;]*;\n/gm, ''));
  // One thing at the top to open, rather than a project three folders down.
  mkdirSync(join(dir, 'Seal test.xcworkspace'));
  writeFileSync(join(dir, 'Seal test.xcworkspace/contents.xcworkspacedata'), '<?xml version="1.0" encoding="UTF-8"?>\n<Workspace version = "1.0">\n   <FileRef location = "group:ios/App/App.xcodeproj"></FileRef>\n</Workspace>\n');
}

if (said('out')) {
  const out = elsewhere(resolve(said('out')));
  await pages(out);
  console.log(`Self-test${auto ? ', going on by itself' : ''}${open ? `, OPEN (${open}), a control` : ''}: ${out}`);
}
if (xcode) {
  await forXcode(elsewhere(xcode));
  console.log(`Self-test for Xcode: open ${join(xcode, 'Seal test.xcworkspace')}`);
}
