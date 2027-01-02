
() => {
  const out = [], seen = new Set(), like = new Map();
  // Down the page too, as a thumb goes (24 December 2026: a dead row under the first screenful was never tapped). Of many alike there, the first four.
  const scrolled = []; const put = () => { while (scrolled.length) { const [e, x, y] = scrolled.pop(); e.scrollLeft = x; e.scrollTop = y; } };
  const bring = (el) => { for (let a = el.parentElement; a; a = a.parentElement) scrolled.push([a, a.scrollLeft, a.scrollTop]); el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); };
  const vis = (el) => { const r = el.getBoundingClientRect(); if (r.width < 6 || r.height < 6) return null;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.pointerEvents === 'none') return null; return r; };
  const path = (el) => { const p = []; while (el && el.nodeType === 1 && el !== document.body) { let i = 1, s = el; while ((s = s.previousElementSibling)) if (s.tagName === el.tagName) i++;
    p.unshift(el.id ? '#' + CSS.escape(el.id) : el.tagName.toLowerCase() + ':nth-of-type(' + i + ')'); if (el.id) break; el = el.parentElement; }
    // anchored at the page when no id is met on the way up, or "div:nth-of-type(4) > button" matches the first such
    // pair anywhere (16 December: a toast's Undo was found as the shopping list's Apples button, tapped twice)
    return (el === document.body ? 'body > ' : '') + p.join(' > '); };
  const all = document.querySelectorAll('button, a[href], [role=button], [onclick], label, summary, *');
  for (const el of all) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    const tag = el.tagName.toLowerCase();
    if (['input', 'textarea', 'select', 'option', 'html', 'body'].includes(tag)) continue;
    const btn = tag === 'button' || tag === 'a' || el.getAttribute('role') === 'button';
    const ptr = getComputedStyle(el).cursor === 'pointer';
    if (!btn && !ptr) continue;
    if (!btn && el.parentElement && getComputedStyle(el.parentElement).cursor === 'pointer') continue;
    if (el.disabled || el.getAttribute('aria-disabled') === 'true' || el.closest('[hidden]')) continue;
    // already the chosen one: a switch that is on, a chip that is picked, the tab one is on. Marked, since a tap there may rightly change nothing
    const on = ['aria-pressed', 'aria-selected', 'aria-checked', 'aria-current'].some(a => ['true', 'page'].includes(el.getAttribute(a))) || /(^|[\s-])(on|sel|selected|active|is-on|cur|current|is-active)($|\s)/.test(el.className && el.className.baseVal === undefined ? el.className : '');
    { let o = 1; for (let a = el; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o < 0.05) continue; }
    if (el.closest('.ui-backdrop') || el.classList.contains('ui-backdrop')) continue;
    if (btn && el.parentElement && el.parentElement.closest('button, a[href], [role=button]')) continue;
    if (el.querySelector('input, textarea, select') && !btn) continue;
    let r = vis(el); if (!r) continue;
    const far = r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth;
    if (far) { const k = el.className + '|' + (el.parentElement && el.parentElement.className), n = like.get(k) || 0; if (n >= 4) continue; bring(el); r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) { put(); continue; } like.set(k, n + 1); }
    const x = Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), y = Math.min(innerHeight - 2, Math.max(1, r.top + r.height / 2));
    const top = document.elementFromPoint(x, y); put(); if (!top || !(top === el || el.contains(top))) continue;
    const p = path(el); if (seen.has(p)) continue; seen.add(p);
    const label = (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || tag).replace(/\s+/g, ' ').trim().slice(0, 40);
    const o = { path: p, label, x, y }; if (on) o.on = true; if (el.getAttribute("role") === "switch" || el.hasAttribute("aria-checked")) o.sw = true; out.push(o);
  }
  return out;
}
