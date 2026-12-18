---
name: company-brain
description: Use in any Everything App chat (strategist, build or voice) before asking Julian anything, after any decision, number, lesson or correction, and whenever the same problem or request comes up a second time. Keeps the company brain current - read it first, write facts back with source and date, newest wins, turn repeats into files.
---

# Company brain

Julian builds the Everything App alone with Claude. The company brain lets one person work like a team: every chat reads the same facts, writes back what it learns, and turns every repeated job into a file.

The method is Garry Tan's (Y Combinator's CEO, 2026): find the one thing slowing you down, remove it with a skill file or a piece of software, and repeat. Once there are many files, facts start to conflict, so track where each fact came from, let the newest win, and let scheduled jobs keep checking.

## Where it lives
- Front page: the project doc `claude/Company brain.md` (Needs you, Rules, Where each fact lives, Current truth, Bottlenecks, Conflicts, Skills, Scheduled tasks, Timeline, Weekly reviews).
- Every fact has one home, listed in the front page's "Where each fact lives" table. Write the fact there, not in a new doc.
- Live numbers, read only: PostHog (usage), Supabase `ai_calls`, `kept` and `reports` (spend, apps, user reports).

## 1. Read before you ask
Before asking Julian anything, look in this order and stop at the first clear answer:
1. `claude/Company brain.md`, then the doc that owns the topic.
2. Project search and memory.
3. The live data: PostHog, Supabase, the repo's git log.
4. The web, for anything about the outside world.

If you still need him, ask one short question in plain words with your best guess attached: "I think X because Y. Right?" Never ask what a doc already answers.

## 2. Write back
After any new decision, number, lesson or correction:
- Add or change one line in the doc that owns it, written as: the fact (source, date). The source says where it came from: "Julian, voice, 18 Dec", "PostHog, 18 Dec", "video: dantesalb3, Business stuffs".
- Standing rules Julian gives also go in his memory.
- Anything that changes the plan also gets one line at the top of the front page's Timeline.

## 3. Newest wins
- When two places disagree, the newer dated fact wins. Fix the doc you own. If another chat owns it, add the clash under Conflicts on the front page: what clashes, which doc should change, who owns it.
- Mark replaced decisions "superseded (date)" instead of deleting them, so the reason survives.
- A video's advice never beats a decision Julian made. Say when they clash.

## 4. Same thing twice = a file
When Julian says something for the second time, the same kind of fault happens twice, or a job is done by hand twice:
- Write the fix as a file: a rule in the doc that owns it, a skill, a script, or a measured check (in the build chat, `tests/faults.md`).
- Log it in the front page's Bottlenecks table: the bottleneck, what removes it, the status.

## 5. Only alert Julian when you need him
He wants as few interruptions as possible. Only he can decide money, prices and spending; links or anything public; anything that cannot be undone; and taste calls he keeps for himself. First try every way around him: another source, a safe default that can be reversed, or doing the free part now. When you do need him, put all the questions in one message.

## House style
Plain, short words. No em dashes. British spelling. Never sugarcoat: say what might fail and why. Never spend money, share a link or post anything without his yes.
