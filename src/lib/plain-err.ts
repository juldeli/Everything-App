/**
 * An app's error as it may leave the phone, to be put right. Its text can quote what was saved ("My diary te"... is not valid JSON), so anything
 * quoted that is not in the app's own page is taken out first. One place for it (23 December 2026): the check of an app made again had a copy
 * of its own, without the half about apostrophes, and "Mum's pills for her heart" went out with the error (the review of 0.89.0).
 */
export const plainErr = (m: string, html: string): string => {
  const bare = m.replace(/(["'`])((?:(?!\1)[\s\S]){2,})\1/g, (all, q: string, words: string) => (html.includes(words) ? all : q + '\u2026' + q));
  // An apostrophe in their words ends the quote early and leaves the rest of them behind (reading 'Mum's tablets'): then
  // everything from the first mark to the last goes.
  const odd = ['"', "'", '`'].some((q) => m.split(q).length % 2 === 0);
  return (bare !== m || odd ? m.replace(/["'`][\s\S]*["'`]/, '\u2026') : m).slice(0, 300);
};
