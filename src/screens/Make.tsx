// "Describe any app": the person says what they want in their own words and watches the AI write it. The same screen
// is used when they ask for an app they already have to be changed.
import { useEffect, useRef, useState } from "react";
import { MAKER } from "../config";
import { useAi } from "../lib/ai";
import { Journey, useCalmFrame } from "./Journey";
import {
  appHtml,
  conceptOf,
  frameDoc,
  hasScreen,
  inkOn,
  nameOf,
  saveAppHtml,
  stageOf,
  takeAsk,
  writeApp,
} from "../lib/make";
import { go, type Route } from "../lib/router";
import { sfx } from "../lib/sound";
import { getTools, saveTool } from "../lib/tools";
import { track } from "../lib/track";
import { cx, uid } from "../lib/util";
import { HUES, checkTool } from "../recipe/types";
import { DictField, I, IconBtn, Slab, confetti, toast } from "../ui/kit";

const IDEAS = [
  "Make me a Quizlet",
  "A gym log for my push, pull, legs split",
  "A calm morning routine with a streak",
  "Track my golf rounds like a real scorecard",
];
const STAGES = [
  "Thinking about what you asked for",
  "Choosing its look",
  "Laying out the screens",
  "Making it all work",
];
const FAIL: Record<string, string> = {
  cut: "It ran out of time before it finished. Try again, or ask for a little less at first and add to it after.",
  network: "It could not reach the AI. Check your connection and try again.",
  busy: "The AI is busy right now. Try again in a minute.",
  ai: "The AI could not write it this time. Try again.",
  budget: "The AI has done all it can for today. It is back tomorrow.",
  code_limit: "You have used today’s builds. It is back tomorrow.",
  no_code: "This link cannot use the AI builder.",
  off: "The AI builder is switched off at the moment.",
  declined: "That is not something this app will build.",
  stopped: "Stopped.",
};

export function Make({ route }: { route: Route }) {
  const editId = route.q.edit || "";
  const old = editId ? getTools().find((t) => t.id === editId) : undefined;
  const oldWish = old && old.cfg.kind === "app" ? old.cfg.wish : "";
  const [ask] = useState(() => (editId ? takeAsk(editId) : ""));
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"ask" | "journey" | "writing" | "fail">(
    editId && ask ? "writing" : "ask",
  );
  const [round, setRound] = useState(0); // a fresh journey each time they start again
  const [soFar, setSoFar] = useState("");
  const [shown, setShown] = useState("");
  const [secs, setSecs] = useState(0);
  const [why, setWhy] = useState("");
  const stop = useRef<AbortController | null>(null);
  const latest = useRef("");
  const started = useRef(false);
  const ai = useAi();
  useCalmFrame();

  const run = (wish: string) => {
    // A new app is built on the journey: looks and questions, answered while it is made. A change is one rewrite.
    if (!old) {
      setRound((n) => n + 1);
      return setPhase("journey");
    }
    const kind = old ? "change" : "build";
    const t0 = Date.now();
    stop.current = new AbortController();
    latest.current = "";
    setSoFar("");
    setShown("");
    setSecs(0);
    setPhase("writing");
    track("app_make", { stage: "start", kind });
    const req = old
      ? ({
          kind: "change",
          wish: oldWish,
          html: appHtml(old.id),
          ask: wish,
        } as const)
      : ({ kind: "build", wish } as const);
    void writeApp(
      req,
      (t) => void (latest.current = t),
      stop.current.signal,
    ).then((r) => {
      const took = Math.round((Date.now() - t0) / 1000);
      if (!r.ok) {
        track("app_make", { stage: "fail", kind, why: r.why, secs: took });
        if (old && r.why === "stopped")
          return go("t/" + old.id, undefined, true);
        setWhy(r.why);
        return setPhase("fail");
      }
      track("app_make", {
        stage: "done",
        kind,
        secs: took,
        chars: r.html.length,
      });
      sfx("win");
      confetti();
      if (old) {
        saveAppHtml(old.id, r.html);
        toast("Changed. Undo is in the menu");
        return go("t/" + old.id, undefined, true);
      }
      const id = uid();
      const made = checkTool({
        v: 1,
        id,
        def: "app",
        name: nameOf(r.html) || "My app",
        look: {
          hue: HUES[Math.floor(Math.random() * HUES.length)],
          mode: "auto",
          emoji: "✨",
          shape: Math.floor(Math.random() * 8),
        },
        made: Date.now(),
        a: {},
        o: {},
        cfg: { kind: "app", wish: wish.slice(0, 1500) },
      });
      if (!made.ok) {
        setWhy("ai");
        return setPhase("fail");
      }
      saveAppHtml(id, r.html);
      saveTool(made.tool);
      go("t/" + id, { fresh: "1" }, true);
    });
  };

  // A change starts writing at once: the words came with the person from the app they were in.
  useEffect(() => {
    if (started.current || !editId) return;
    started.current = true;
    if (old && ask) run(ask);
    else go(old ? "t/" + old.id : "", undefined, true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // While it is being written: the clock, and every second and a half a fresh picture of the page so far.
  useEffect(() => {
    if (phase !== "writing") return;
    const t0 = Date.now();
    const clock = window.setInterval(() => {
      setSecs(Math.round((Date.now() - t0) / 1000));
      setSoFar(latest.current);
    }, 500);
    const paint = window.setInterval(() => setShown(latest.current), 1500);
    return () => {
      window.clearInterval(clock);
      window.clearInterval(paint);
    };
  }, [phase]);
  useEffect(() => () => stop.current?.abort(), []);

  const back = () => {
    stop.current?.abort();
    go(old ? "t/" + old.id : "", undefined, true);
  };

  if (phase === "journey")
    return (
      <Journey
        key={round}
        wish={text.trim()}
        onBack={() => setPhase("ask")}
        onFail={(w) => {
          setWhy(w);
          setPhase("fail");
        }}
      />
    );

  if (phase === "writing") {
    const stage = stageOf(soFar);
    const idea = conceptOf(soFar);
    const name = idea.name || nameOf(soFar);
    const bg = idea.colours[0] || "";
    const acc = idea.colours[1] || "";
    const screen = hasScreen(shown);
    // How far along, judged by how much has been written against how long these usually are. It never says done.
    const usual = old ? Math.max(appHtml(old.id).length, 20000) : 42000;
    const pct = Math.min(96, Math.round((soFar.length / usual) * 100));
    return (
      <div className="scr mk">
        <div className="scr-top">
          <IconBtn label="Stop" sound="back" onClick={back}>
            <I.close />
          </IconBtn>
          <div className="t-name">
            <span className="clip">
              {old ? `Changing ${old.name}` : name || "Writing your app"}
            </span>
          </div>
          <span
            className="small num"
            style={{ minWidth: 44, textAlign: "right" }}
          >
            {secs}s
          </span>
        </div>
        <div className="scr-body">
          {/* The idea, in the app's own colours: it arrives in the first second or two, long before there is a screen. */}
          <div
            className={cx(
              "mk-idea-card",
              screen && "small-card",
              !name && "blank",
            )}
            style={bg ? { background: bg, color: inkOn(bg) } : undefined}
          >
            <b
              className="mk-idea-name"
              style={acc && bg ? { color: acc } : undefined}
            >
              {name || (old ? old.name : "Your app")}
            </b>
            {!screen && (
              <p className="mk-idea-text">
                {idea.idea ||
                  (old
                    ? "Reading your app and what you asked for."
                    : "Reading what you asked for and deciding what to make.")}
              </p>
            )}
            {idea.colours.length > 1 && (
              <span className="mk-swatches" aria-hidden="true">
                {idea.colours.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
            )}
          </div>
          {screen && (
            <div className="mk-stage">
              {/* A picture of the first screen as written. Its script is cut off: nothing in it can run or be tapped. */}
              <iframe
                className="mk-frame"
                title="Your app, so far"
                sandbox=""
                tabIndex={-1}
                aria-hidden="true"
                srcDoc={frameDoc(shown, false)}
              />
            </div>
          )}
          <div className="mk-status" role="status">
            <span className="mk-bar" aria-hidden="true">
              <i style={{ width: pct + "%", background: acc || undefined }} />
            </span>
            <span className="mk-line">
              <b>{STAGES[stage]}</b>
              <span className="small muted num">
                {soFar
                  ? `${soFar.split("\n").length.toLocaleString()} lines written`
                  : "Starting"}
              </span>
            </span>
            <span className="small muted">
              {stage < 3
                ? "It takes a minute or two. Stay and watch, or come back."
                : "This is the long part. It opens by itself when the last line is written."}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "fail") {
    const care = why === "declined_care";
    return (
      <div className="scr mk">
        <div className="scr-top">
          <IconBtn label="Back" sound="back" onClick={back}>
            <I.back />
          </IconBtn>
          <div className="t-name">
            <span className="clip">
              {care || why === "declined"
                ? "Not this one"
                : "It did not finish"}
            </span>
          </div>
          <span style={{ width: 44 }} />
        </div>
        <div className="scr-body">
          <div className="k-empty">
            <div>
              {care ? (
                <p>
                  This is not something the app will build. If things are hard
                  at the moment, talking to someone can help. In the UK you can
                  call Samaritans free on <a href="tel:116123">116 123</a>, any
                  time, day or night. If you are under 19, Childline is free on{" "}
                  <a href="tel:08001111">0800 1111</a>.
                </p>
              ) : (
                <p>{FAIL[why] || FAIL.ai}</p>
              )}
            </div>
          </div>
        </div>
        <div className="scr-foot">
          {!care &&
            why !== "declined" &&
            !["no_code", "off", "budget", "code_limit"].includes(why) && (
              <Slab
                tone="acc"
                size="lg"
                onClick={() => run(old ? ask : text.trim())}
              >
                Try again
              </Slab>
            )}
          <Slab
            size="lg"
            sound="back"
            onClick={() => (old ? back() : setPhase("ask"))}
          >
            {old ? "Back to the app" : "Change what I asked for"}
          </Slab>
        </div>
      </div>
    );
  }

  const ok = text.trim().length >= 4 && ai;
  return (
    <div className="scr mk">
      <div className="scr-top">
        <IconBtn label="Back" sound="back" onClick={back}>
          <I.back />
        </IconBtn>
        <div className="t-name">
          <span className="clip">Describe your app</span>
        </div>
        <span style={{ width: 44 }} />
      </div>
      <div className="scr-body">
        <div className="mk-ask">
          <DictField
            className="mk-text"
            multiline
            autoFocus
            value={text}
            onChange={setText}
            max={1200}
            placeholder="Say what you want in a line. Then you build it by tapping: it asks you the rest."
            label="Describe your app"
          />
          <p className="small muted">
            This goes to our AI. It shows you looks to pick from and asks what
            you want, and builds your app while you answer. About three minutes.{" "}
            {MAKER} does not see what you type here.
          </p>
          {!text.trim() && (
            <>
              <span className="fc-side">Or start from one of these</span>
              <div className="mk-ideas">
                {IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    className="mk-idea"
                    onClick={() => (sfx("tap"), setText(idea))}
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="grow" />
        </div>
      </div>
      <div className="scr-foot">
        <Slab
          tone="acc"
          size="lg"
          sound="pick"
          disabled={!ok}
          onClick={() => run(text.trim())}
        >
          {ai ? "Start building" : "The AI builder is not on for this link"}
        </Slab>
      </div>
    </div>
  );
}
