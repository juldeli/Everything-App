"""One test shared over several machines (24 December 2026): SHARE=1-2 is the first of two. Every part of the test falls to exactly one share, so
nothing is left out however many there are, and a part added later finds its own place. tests/part.sh names the shares."""
import os


def mine(parts):
    """The parts that fall to this share, in their own order: all of them when there is no share."""
    at, of = map(int, (os.environ.get('SHARE') or '1-1').split('-'))
    parts = list(parts)
    got = parts[at - 1::of]
    if of > 1: print(f'share {at} of {of}: {", ".join(getattr(p, "__name__", str(p)) for p in got)} ({len(got)} of {len(parts)} parts)', flush=True)
    return got
