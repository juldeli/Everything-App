// Depth, a test switch (20 December 2026; Julian, voice: "the most important part is the depth, the visual depth").
// ?depth=1 on a link turns it on for that tab (kept until ?depth=0 or the tab closes): pages built on the kit then get
// kit/v1/depth.css and depth.js written in after the kit, and the 3D pictures of public/kit3d. Off, every page is
// exactly what it was. It stays a switch until Julian picks it from the deck.
export function depthOn(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get('depth') === '1') sessionStorage.setItem('depth', '1');
    if (q.get('depth') === '0') sessionStorage.removeItem('depth');
    return sessionStorage.getItem('depth') === '1';
  } catch {
    return false;
  }
}

/** Where the kit's 3D pictures are, as a full address: a written app runs in a frame with no address of its own. */
export function kit3dBase(): string {
  try {
    return location.origin + location.pathname.replace(/[^/]*$/, '') + 'kit3d/';
  } catch {
    return 'kit3d/';
  }
}
