// Reading a card aloud with the voices already on the phone: free, instant, and nothing leaves the device.
// Offered only where the browser can do it (canSay), so the button never promises what will not work.
const LANGS: Record<string, string> = {
  french: 'fr-FR', spanish: 'es-ES', german: 'de-DE', italian: 'it-IT', portuguese: 'pt-PT', mandarin: 'zh-CN', chinese: 'zh-CN', japanese: 'ja-JP',
  korean: 'ko-KR', russian: 'ru-RU', arabic: 'ar-SA', dutch: 'nl-NL', greek: 'el-GR', hindi: 'hi-IN', polish: 'pl-PL', turkish: 'tr-TR', welsh: 'cy-GB', swedish: 'sv-SE',
}; // prettier-ignore

export const canSay = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

/** The voice for a tool's subject: "French" gives a French voice, anything that is not a language gives none. */
export const langOf = (subject: string): string => LANGS[subject.trim().toLowerCase()] || '';

export function say(text: string, lang: string): void {
  if (!canSay()) return;
  try {
    const u = new SpeechSynthesisUtterance(text.replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').slice(0, 300));
    u.lang = lang || navigator.language || 'en-GB';
    u.rate = 0.95;
    window.speechSynthesis.cancel(); // a new card cuts off the last one
    window.speechSynthesis.speak(u);
  } catch {
    /* a phone with no voices says nothing */
  }
}
