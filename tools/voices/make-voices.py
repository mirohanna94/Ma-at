"""Records the stand-in voices. See ideas/voices/README.md for the setup.

    python tools/voices/make-voices.py <folder with the Kokoro files> <folder for the recordings> [voice ...]

Writes one file for each line, <voice>/<bold|timid>/<mood>-<line>.mp3, so an actor's recording can replace any of them.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import pyworld
from kokoro_onnx import Kokoro
from scipy.ndimage import gaussian_filter1d

HERE = Path(__file__).parent
RATE = 24000
FRAME_MS = 5.0

# Each voice is a mix of several of Kokoro's, so it is nobody's own. `pitch` is the usual pitch in hertz, `throat` is
# below 1 for a bigger body, and `rough` is how much the voice wavers and rasps.
VOICES = {
    "old-man": dict(mix={"bm_george": 0.6, "im_nicola": 0.2, "hm_omega": 0.2}, pitch=112, throat=0.97, pace=0.86, rough=0.5, lines="court"),
    "commander": dict(mix={"am_fenrir": 0.4, "bm_lewis": 0.4, "pm_alex": 0.2}, pitch=92, throat=0.92, pace=1.0, rough=0.1, louder=2.5, lines="court"),
    "scribe": dict(mix={"bm_daniel": 0.5, "am_michael": 0.3, "hm_psi": 0.2}, pitch=138, throat=1.05, pace=1.06, rough=0.0, lines="court"),
    "big-man": dict(mix={"am_puck": 0.4, "bm_george": 0.3, "am_michael": 0.3}, pitch=108, throat=0.88, pace=0.96, rough=0.15, lines="court"),
    "woman": dict(mix={"bf_emma": 0.6, "bf_isabella": 0.2, "if_sara": 0.2}, pitch=192, throat=1.0, pace=0.95, rough=0.0, lines="family"),
}

# What a mood does: pitch up or down in semitones, how much the tune of the sentence moves, pace, loudness in decibels,
# trembling, breath, and how sharp the sound is.
MOODS = {
    "calm": dict(up=0, tune=1.0, pace=1.0, loud=0, tremble=0, breath=0, sharp=0),
    "pleased": dict(up=1.8, tune=1.45, pace=1.07, loud=1, tremble=0, breath=0, sharp=1),
    "angry": dict(up=0.8, tune=1.3, pace=1.08, loud=3, tremble=0, breath=0, sharp=4),
    "afraid": dict(up=2.8, tune=1.1, pace=1.14, loud=-1, tremble=0.35, breath=0.25, sharp=0),
    "hurt": dict(up=-1.2, tune=0.7, pace=0.84, loud=-2, tremble=0.08, breath=0.25, sharp=-2),
}
MANNERS = {
    "bold": dict(up=0, tune=1.1, pace=1.0, loud=1, tremble=0, breath=0, sharp=1),
    "timid": dict(up=0.7, tune=0.85, pace=0.94, loud=-2, tremble=0.05, breath=0.15, sharp=-2),
}


def shape(sound, voice, mood, manner):
    sound = sound.astype(np.float64)
    pitch, times = pyworld.harvest(sound, RATE, f0_floor=60, f0_ceil=500, frame_period=FRAME_MS)
    spectrum = pyworld.cheaptrick(sound, pitch, times, RATE)
    noise = pyworld.d4c(sound, pitch, times, RATE)
    voiced = pitch > 0

    total = {key: mood[key] + manner[key] for key in ("up", "tremble", "breath", "sharp")}
    middle = np.median(np.log2(pitch[voiced]))
    target = np.log2(voice["pitch"]) + total["up"] / 12
    moved = np.zeros_like(pitch)
    moved[voiced] = target + (np.log2(pitch[voiced]) - middle) * mood["tune"] * manner["tune"]
    seconds = np.arange(len(pitch)) * FRAME_MS / 1000
    moved += total["tremble"] / 12 * np.sin(2 * np.pi * 6.2 * seconds)
    wander = gaussian_filter1d(np.random.default_rng(7).normal(size=len(pitch)), 2)
    moved += voice["rough"] / 12 * wander
    moved = np.where(voiced, 2**moved, 0)

    bins = spectrum.shape[1]
    hertz = np.linspace(0, RATE / 2, bins)
    if voice["throat"] != 1:
        source = np.arange(bins) / voice["throat"]
        spectrum = np.ascontiguousarray(np.stack([np.interp(source, np.arange(bins), row) for row in spectrum]))
    tilt = total["sharp"] * np.clip(np.log2(np.maximum(hertz, 1) / 1000), 0, 2)
    spectrum = spectrum * 10 ** (tilt / 10)
    breath = np.clip(total["breath"] + voice["rough"] * 0.2, 0, 0.6) * np.clip(hertz / 4000, 0, 1)
    noise = noise + (1 - noise) * breath
    return pyworld.synthesize(moved, spectrum, np.ascontiguousarray(noise), RATE, FRAME_MS)


def finish(sound, decibels):
    heard = np.where(np.abs(sound) > np.abs(sound).max() * 0.02)[0]
    sound = sound[max(heard[0] - 700, 0) : heard[-1] + 2000]
    loud = sound[np.abs(sound) > np.abs(sound).max() * 0.05]
    sound = sound / np.sqrt(np.mean(loud**2)) * 0.13 * 10 ** (decibels / 20)
    peak = np.abs(sound).max()
    if peak > 0.95:
        sound = np.tanh(sound / peak * 1.3) / np.tanh(1.3) * 0.95
    fade = min(240, len(sound) // 4)
    sound[:fade] *= np.linspace(0, 1, fade)
    sound[-fade * 3 :] *= np.linspace(1, 0, fade * 3)
    return sound.astype(np.float32)


def save(sound, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    command = ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
    subprocess.run([*command, "-c:a", "libmp3lame", "-b:a", "56k", str(path)], input=sound.tobytes(), check=True)


def main():
    model, out = Path(sys.argv[1]), Path(sys.argv[2])
    names = sys.argv[3:] or list(VOICES)
    speaker = Kokoro(str(model / "kokoro-v1.0.onnx"), str(model / "voices-v1.0.bin"))
    lines = json.loads((HERE / "lines.json").read_text())
    for name in names:
        voice = VOICES[name]
        style = sum(speaker.get_voice_style(part) * share for part, share in voice["mix"].items()).astype(np.float32)
        for line, moods in lines[voice["lines"]].items():
            for mood, words in moods.items():
                for manner, text in zip(MANNERS, words):
                    pace = voice["pace"] * MOODS[mood]["pace"] * MANNERS[manner]["pace"]
                    sound, _ = speaker.create(text, voice=style, speed=pace, lang="en-gb")
                    sound = shape(sound, voice, MOODS[mood], MANNERS[manner])
                    sound = finish(sound, MOODS[mood]["loud"] + MANNERS[manner]["loud"] + voice.get("louder", 0))
                    save(sound, out / name / manner / f"{mood}-{line}.mp3")
        print(name, "done", flush=True)


main()
