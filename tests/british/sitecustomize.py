# A test's phone is a British one unless the test says otherwise (30 December 2026). Playwright's own is American, and our 32 apps now speak
# American on such a phone ("Customize", "Vacation"), while nearly every test was written against the British words. tests/part.sh puts this folder
# on Python's path. The walks that are a reviewer's in California (tests/reviewer.py) and tests/american.py go without it.
def british():
    try:
        from playwright.sync_api import Browser, BrowserType
    except ImportError:
        return
    for kind, name in ((Browser, 'new_context'), (Browser, 'new_page'), (BrowserType, 'launch_persistent_context')):
        plain = getattr(kind, name)

        def ours(self, *a, __plain=plain, **k):
            k.setdefault('locale', 'en-GB')
            return __plain(self, *a, **k)

        setattr(kind, name, ours)


british()
