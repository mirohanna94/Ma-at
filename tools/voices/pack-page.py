"""Packs the recordings for the listening page: one file for each voice, plus the words.

    python tools/voices/pack-page.py <folder with the recordings> <folder of the page>
"""
import base64
import json
import sys
from pathlib import Path

recordings, page = Path(sys.argv[1]), Path(sys.argv[2])
for voice in recordings.iterdir():
    if not voice.is_dir():
        continue
    clips = {f"{path.parent.name}/{path.stem}": base64.b64encode(path.read_bytes()).decode() for path in sorted(voice.glob("*/*.mp3"))}
    (page / f"voice-{voice.name}.json").write_text(json.dumps(clips, indent=0))
(page / "lines.json").write_text((Path(__file__).parent / "lines.json").read_text())
