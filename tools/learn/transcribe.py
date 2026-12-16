"""Transcribe every video in a folder with faster-whisper, writing one JSON file of results.

Usage: python3 -I transcribe.py <videos folder> <out.json> [model]
"""
import json
import os
import subprocess
import sys
import time

import numpy as np
from faster_whisper import WhisperModel


def audio(path):
    """The sound as 16 kHz mono floats, decoded by ffmpeg (this machine's PyAV does not match faster-whisper)."""
    raw = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0

src, out = sys.argv[1], sys.argv[2]
name = sys.argv[3] if len(sys.argv) > 3 else 'small.en'
model = WhisperModel(name, device='cpu', compute_type='int8', cpu_threads=2)
done = {}
if os.path.exists(out):
    done = json.load(open(out))
files = sorted(f for f in os.listdir(src) if f.endswith('.mp4'))
for f in files:
    if f in done:
        continue
    t0 = time.time()
    segs, info = model.transcribe(audio(os.path.join(src, f)), beam_size=1, vad_filter=True, language='en')
    lines = [{'s': round(s.start, 1), 'e': round(s.end, 1), 't': s.text.strip()} for s in segs]
    done[f] = {'secs': round(info.duration, 1), 'lines': lines}
    json.dump(done, open(out, 'w'), ensure_ascii=False, indent=1)
    print(f'{len(done)}/{len(files)} {round(time.time() - t0, 1)}s {f[:70]}', flush=True)
print('ALL DONE', flush=True)
