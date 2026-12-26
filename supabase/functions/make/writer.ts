// The AI that writes the apps, and how it is asked (23 December 2026, claude/Phone test orders, section 1b).
//
// Sonnet 5.5 is asked not to think before it writes. Sonnet 5.6 takes no such word: it thinks as much as it finds fit, and "low" keeps that short
// (platform.claude.com/docs/en/models/sonnet-5-6/migration-guide). What it thinks is paid for as if it were written and counts towards the
// most it may write, so each step has room for it on top, or a page would stop half way. The price of a token is the same.
//
// Off until settings "ai" say "writer": "5.6"; the lead's own tests may ask for it for one call ("cost": {"writer": "5.6"}, trim.ts).
//
//   update public.settings set value = value || '{"writer": "5.6"}', updated_at = now() where key = 'ai';
//   update public.settings set value = value - 'writer', updated_at = now() where key = 'ai';
//
// Plain code: no network, no Deno.
export const TODAY = 'claude-sonnet-5-5';
export const NEXT = 'claude-sonnet-5-6';
/** The dearer AI, for the lead's own comparisons only ("cost": {"writer": "opus"}): twice the price of a token, and it thinks as NEXT does (26 December 2026). */
export const BIG = { model: 'claude-opus-5-6', in: 4 / 1e6, out: 20 / 1e6 };
/**
 * The AI that asks the questions, when settings "ai" say "asker": "haiku" (24 December 2026, claude/Cost cuts on 5.6.md, step 4). It writes no app: it reads the wish and
 * answers with the looks and the questions, 11 cents of the 76 an app costs. Off until its questions have been laid beside today's and judged.
 */
export const ASKER = 'claude-haiku-5-5';
/** The most a step may write, with room to think where the model does. */
export const roomFor = (model: string, max: number): number => (model === NEXT || model === BIG.model ? max + (max >= 11000 ? 16000 : 6000) : max);
/** What goes into the question beside its words. `max`: the most the step itself may write. */
export const howAsked = (model: string, max: number, stream = false): Record<string, unknown> => ({
  model,
  max_tokens: roomFor(model, max),
  ...(stream ? { stream } : {}),
  ...(model === ASKER ? { thinking: { type: 'disabled' }, output_config: { effort: 'medium' } } : model === NEXT || model === BIG.model ? { thinking: { type: 'adaptive' }, output_config: { effort: 'low' } } : { thinking: { type: 'between_tools' } }),
});
