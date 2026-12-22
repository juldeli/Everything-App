# Julian's folders, his learning videos and his build list

Moved here word for word from CLAUDE.md on 22 December 2026 (it had grown to 448 KB and was loaded whole at every start). "Below" and "above" in the text mean the notes as they were in one file: search `docs/notes/`. Newer facts win over older ones.

- Julian's folders and his learning videos (0.22.5, 13 December 2026, night)
- The build list (kept in the project as `claude/Build list.md`: read it before choosing what to do next)

## Julian's folders and his learning videos (0.22.5, 13 December 2026, night)

**Standing rule (Julian, 22:28): Claude always has the `EVERYTHING APP` folder on his Desktop, and inside it `learningforeverything`, where he puts videos that should shape the work. Watch every video in it** (new ones from time to time), add what they teach to the project doc `claude/Design lessons from videos.md`, and put it into the app (Julian, 22:42: "take what you learn and implement into the app").

- **Getting at them:** the folder is `/Users/juliandelorenzo/Desktop/EVERYTHING APP` on his Mac (connected through the device tools; ask with `device_request_folder_access` if a new session does not have it: the Desktop cannot be listed before a grant, and a request for a folder that does not exist fails). List it with `device_list_dir`, stage the videos into the workspace with `device_stage_files` (at most 50 files and 500 MB a call; they land in `/mnt/user-data/uploads/EVERYTHING APP/...`).
- **Watching them:** `/home/claude/learn/transcribe.py` transcribes with faster-whisper (`small.en`, int8, about 7 seconds a video on this machine; the model downloads from Hugging Face, which this machine can reach; audio is decoded with ffmpeg because the installed PyAV does not match faster-whisper), and `/home/claude/learn/sheets.py` makes one picture of nine frames per video. Words on screen that the voice does not say (font names, for example) need a full-size crop of the frames.
- **The first 67 (13 December):** all from one designer creator, on colour (60-30-10; two quiet colours and one loud; the accent across the colour wheel, from the subject, on what matters), fonts (lists of fonts that look AI-made and ones that do not), the tells of AI-made design, type and surface finish, motion details, the laws of UX, behaviour and paywalls, and named aesthetics. All of it is in the project doc.
- **What went in (0.22.5):** Instrument Sans and JetBrains Mono, both on the videos' list of fonts that look AI-made, are no longer offered (an app that picked one keeps it); Familjen Grotesk, EB Garamond, Commit Mono and Departure Mono (all OFL, from @fontsource) are. The colour step offers the colours across the wheel from the page first (a warm page gets blue first). The AI's rules (`make`): 60-30-10 colour with the band in a deep tone of the look and the accent on the one thing that matters; the accent rule for the four looks (across the wheel from the page, ideally from the subject, never the same family as the page; the Familiar look keeps its app's colours); more tells of generated apps; type finish; surface finish; motion details; the laws of UX.
- **Live:** the app 0.22.5 (walk: all four parts 0 problems) and `make`, `make-a`..`make-d` at 135e6d9 (13 December, about 23:07). Checked on the test copies first: the ask step's looks followed the accent rule (for the cutting-down tracker: a cool pale blue with orange, dark teal with gold, slate with brass, pine with burnt orange; for a budget: white with coral, kraft green with stamped red, mint with amber, navy with gold), and a one-call build of the same tracker came out calm and dark with its teal accent on the main button only, its number centred in its ring and no mascot.

## The build list (kept in the project as `claude/Build list.md`: read it before choosing what to do next)

Julian keeps a list of things to add and gives feedback after going through the app himself. Add to the list when he or a tester asks for something; do not start an item he has only asked to be listed.

- **Daniel, 10 December, the first outside user of the journey** (a trading calendar with profit and loss per day, on Julian's link; one build and two changes, all worked, about $1.00). He did not get exactly what he wanted:
  1. **It looked juvenile, not professional**, "like all the vibe coded apps". Two sources: the look the AI gives a serious subject (a trading tool should look like a pro tool: no mascots, sober looks among the four), and our own builder screens (emoji on every option, chunky playful buttons).
  2. **No manual entry: connect to his broker.** Not possible live (written apps are sealed from the network, and each broker needs its own link and login). The step that is possible: import the trade history file the broker exports, so nothing is typed. That should be something every written app can do.
  3. **A dictate button on every text box** (describe, "My own words", the look, Change). Browsers can do it. Check it on an iPhone opened from the home screen, and say on screen if the speech leaves the phone (in Chrome it goes to Google).
- **"Change" has now run on the real AI:** twice in Daniel's session, 113 and 129 seconds, both fine. The second was 29,000 tokens, close to the ceiling.

