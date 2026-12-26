// Pictures of things in an app the AI wrote at the calm level (26 December 2026; supabase/functions/make/calm.ts). The AI draws no picture: it names
// one of the objects Microsoft's designers made (public/kit3d, Fluent Emoji 3D, MIT), as <img class="ui-thing" src="thing:apple">, and the phone puts
// the object's own address there when the page is opened. A name that is not in the set shows nothing rather than a broken picture.
import kit3d from '../../public/kit3d/index.json';
import { kit3dBase } from './depth';
import { read } from './store';

const NAMES = new Set<string>(kit3d.names);

/** An app written at the calm level says which shape its first screen has, in its opening note. */
export const calmOf = (html: string): string => /\nSHAPE:\s*"?([a-z]{3,9})\b/i.exec(String(html || '').slice(0, 3000))?.[1].toLowerCase() || '';

/** What one saved app (by its page) or several opened with, newest first: the next one is told, so that it takes another. */
export const shapesOf = (ids: readonly string[]): string[] => [...new Set(ids.map((id) => calmOf(read<string>('app:' + id, ''))).filter(Boolean))].slice(0, 3);

const BLANK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

/**
 * The page with its objects in place. One named in the page's own markup, or whole in a line of its script, is put in here. One whose name the
 * script puts together (`thing:${food}`) is seen to as it is added: its address cannot be loaded, the picture says so, and it is given the real one.
 */
export function withThings(given: string): string {
  const base = kit3dBase();
  // A game draws them on its canvas (g.thing in kit/v1/game.js), and asks here where a picture is.
  const html = /\bg(?:ame)?\.thing\s*\(/.test(given)
    ? given.replace('<!--KIT-->', () => `<!--KIT--><script data-kit-things>window.UI_THINGS=function(n){n=String(n).toLowerCase();return ${JSON.stringify(` ${[...NAMES].join(' ')} `)}.indexOf(' '+n+' ')>=0?${JSON.stringify(base)}+n+'.webp':''}</script>`)
    : given;
  if (!/\bthing:/.test(html)) return html;
  const page = html.replace(/(\bsrc\s*=\s*\\?["'])thing:([a-z0-9-]+)(?=\\?["'])/gi, (_all, src: string, name: string) => src + (NAMES.has(name.toLowerCase()) ? base + name.toLowerCase() + '.webp' : BLANK));
  if (!/\bthing:/.test(page)) return page;
  const names = JSON.stringify([...NAMES].join(' '));
  const late = `<script data-kit-things>(function(){var N=' '+${names}+' ',B=${JSON.stringify(base)};function put(i){var s=i.getAttribute&&i.getAttribute('src')||'';if(s.slice(0,6)!=='thing:')return;var n=s.slice(6).toLowerCase();i.src=/^[a-z0-9-]+$/.test(n)&&N.indexOf(' '+n+' ')>=0?B+n+'.webp':${JSON.stringify(BLANK)}}
addEventListener('error',function(e){if(e.target&&e.target.tagName==='IMG')put(e.target)},true);
new MutationObserver(function(l){l.forEach(function(m){if(m.type==='attributes')return put(m.target);[].forEach.call(m.addedNodes,function(n){if(n.nodeType!==1)return;if(n.tagName==='IMG')put(n);[].forEach.call(n.querySelectorAll('img[src^="thing:"]'),put)})})}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']})})()</script>`;
  return page.replace('<!--KIT-->', () => '<!--KIT-->' + late);
}
