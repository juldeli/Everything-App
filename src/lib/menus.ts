// Four screens, everybody's since Julian picked them (23 December 2026, 22:49: "new"); ?menus=0 shows the old ones on the web link (23 December 2026, Julian on every app's menu: "it just looks too basic… Doesn't fit", and on the age
// question, "Can we send this to Claude?" and "How your apps are kept safe": "they just look really basic"). Each is matched to a real screen (reports/menus.md): the menu and the safety page to Revolut's Security, the age
// question to Headspace's "Choose a length", the Claude question to the rows of Finch's progress. Not one word that Apple needs is changed.
import { LINK, NATIVE } from '../config';
export const MENUS: boolean = NATIVE || LINK?.kept('menus', 'menus', ['0'], '1') !== '0';
if (MENUS) void import('../menus.css');
