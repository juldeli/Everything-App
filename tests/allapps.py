"""The list of our own apps begins with six in the App Store version, and "See all" brings the rest (30 December 2026). A test that is about
something else on that list has the button pressed for it as soon as it is there. What the first six look like: tests/nogames.py."""

SEE_ALL = """(() => { const go = () => { const b = document.querySelector('.rd-all'); if (b) b.click(); };
  const start = () => { go(); new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true }); };
  if (window.top !== window) return; if (document.documentElement) start(); else addEventListener('DOMContentLoaded', start); })()"""


def whole(ctx):
    ctx.add_init_script(SEE_ALL)
    return ctx
