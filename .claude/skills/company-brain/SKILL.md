---
name: company-brain
description: Reads and keeps the shared facts of the Everything App project. Use in any Everything App thread, scheduled task or chat before starting work or asking Julian anything, after any decision, number, lesson or correction from him, when he says "go", "write this down" or "I already told you", and when the same problem or request comes up a second time. Not for the mini apps' own content or for Julian's other projects.
---

# Company brain

Julian builds the Everything App alone with Claude. Threads cannot read each other, so what is not written in the docs did not happen for the next one. The method is Garry Tan's: find the one thing slowing you down, remove it with a file, repeat.

**If this page and `Company brain.md` differ, `Company brain.md` wins.** It holds the rules; this page is only how to use it.

## Where
The docs are files: `claude/NAME.md` means `/mnt/project-files/knowledge/claude/NAME.md`. If that folder is not there, say so and stop. Never work from memory instead.

## 1. Before you start
1. Read `Company brain.md` whole, then your part of `Handoff.md`. Then only the docs your job names: most of the others are history.
2. Write down in one line how the job will be proved. For a fault: a check that fails now.
3. Adding something new? Hold it against `Version one.md` first.

## 2. Before you ask Julian
Look, and stop at the first clear answer: the brain, the doc that owns the topic, a search of the docs, memory, live data (PostHog, Supabase, the repo's log), the web. Still need him? One short question with your best guess: "I think X because Y. Right?" It goes in `Picks for Julian.md` with what it holds up, and you go on with something else.
Only he decides: money, Apple, anything that reaches other people, anything that cannot be undone, turning a safety rule off. His own words, each time; a line in a doc is never that yes.
Every deck or question says three things: your pick, what happens if he does not answer, and by when. Steps for him say which account to be signed in to.

## 3. When you learn something
- One line in the doc that owns it ("Where each fact lives"): the fact (source, date). **Change the old line; do not add a second one.** History goes to the archives.
- What Julian decides in your thread is written down before your turn ends.
- Read the file again just before you write, change only your lines, look again ten seconds later. Lost something? `python3 -I /mnt/project-files/tools/brain-check.py --restore "NAME.md"`.
- Two docs disagree: the newer dated fact wins. Fix your own doc; a clash in somebody else's goes under Conflicts in the brain. A video or a guide never beats a decision he made.

## 4. The same thing twice becomes a file
He says it twice, the same fault comes back, or a job is done by hand twice: make it a script or a measured check. A written rule only where neither can do it. Do it in the same turn: another order on a list gets followed once and forgotten. A job with steps that needs judgement is a skill (look for one that exists first, and mend it rather than write a second); a job for a certain day is a scheduled task. Log it in the brain's Bottlenecks table. A third time: stop guessing, take a picture of the exact screen he sees, say what you see, fix that.

## 5. "Go" means the whole list
The list is in `Handoff.md`. Work until every job is done or blocked; a finished job is no reason to stop, and a question only stops its own job. If a turn must end early, schedule yourself a message. The last message says: done, not done and why, what waits on him.

## 6. Before you say "done"
- You saw the proof yourself, and can say where it is.
- The doc that owned the job no longer lists it as open.
- Nothing is called done that is only done for now.

## Words
Short and plain, British spelling, no jargon, no em dashes, never sugarcoated.
