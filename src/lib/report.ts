// The Report button: anything the AI made can be reported, and Julian reads every report.
//
// Apple asks for this in apps where an AI makes things (App Review Guidelines 1.2, which since October 2026 names "AI
// content creation apps"), and Anthropic asks for a way to report problems in apps young people use. A report goes to
// the app's own server (supabase/functions/report), not to the usage tracking, so it still arrives when someone has
// switched sharing off. It carries what was made (the app's page, or the plan of a tool), the reason they picked and
// any words they added, and never what they saved inside it.
import { REPORT_URL } from '../config';
import { deviceId } from './ai';
import { getSettings, track } from './track';

export type Reason = 'harm' | 'broken' | 'other';

export async function sendReport(r: { what: 'app' | 'tool'; reason: Reason; name: string; body: string; note?: string }): Promise<boolean> {
  try {
    const res = await fetch(REPORT_URL, {
      method: 'POST',
      // Plain text, so the browser does not ask the server's permission first: one trip, not two.
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ ...r, note: r.note || '', code: getSettings().invite, device: deviceId() }),
    });
    const ok = res.ok;
    track('report_sent', { what: r.what, reason: r.reason, ok });
    return ok;
  } catch {
    track('report_sent', { what: r.what, reason: r.reason, ok: false });
    return false;
  }
}
