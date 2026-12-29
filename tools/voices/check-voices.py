"""Has a listening program write down every recording, and prints the ones it heard wrong.

    python tools/voices/check-voices.py <folder with whisper base.en from sherpa-onnx> <folder with the recordings> [voice ...]
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import sherpa_onnx

model, recordings = Path(sys.argv[1]), Path(sys.argv[2])
lines = json.loads((Path(__file__).parent / "lines.json").read_text())


def listener(kind):
    return sherpa_onnx.OfflineRecognizer.from_whisper(
        encoder=str(model / f"base.en-encoder{kind}.onnx"),
        decoder=str(model / f"base.en-decoder{kind}.onnx"),
        tokens=str(model / "base.en-tokens.txt"),
        num_threads=2,
    )


# The quick listener sometimes gets stuck repeating a word, so what it hears wrong goes to the slower, better one.
quick, careful = listener(".int8"), listener("")


def hear(ears, sound):
    stream = ears.create_stream()
    stream.accept_waveform(16000, np.concatenate([np.zeros(4000, np.float32), sound, np.zeros(8000, np.float32)]))
    ears.decode_stream(stream)
    return stream.result.text.strip()


plain = lambda text: re.sub(r"[^a-z ]", "", text.lower()).strip()
wrong = total = 0
names = sys.argv[3:]
for path in sorted(recordings.glob("*/*/*.mp3")):
    voice, manner = path.parts[-3:-1]
    if names and voice not in names:
        continue
    mood, line = path.stem.split("-")
    text = lines["family" if voice == "woman" else "court"][line][mood][manner == "timid"]
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-f", "f32le", "-ar", "16000", "-ac", "1", "-"], capture_output=True, check=True).stdout
    sound = np.frombuffer(raw, np.float32)
    right = lambda heard: difflib.SequenceMatcher(None, plain(text), plain(heard)).ratio() >= 0.93
    heard = hear(quick, sound)
    if not right(heard):
        heard = hear(careful, sound)
    total += 1
    if not right(heard):
        wrong += 1
        print(f"{voice}/{manner}/{path.stem}: {text!r} heard as {heard!r}")
print(f"{total - wrong} of {total} heard right")
