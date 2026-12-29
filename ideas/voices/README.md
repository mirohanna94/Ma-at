# Voices

People at court say something short out loud, such as a hello, a goodbye, a yes, a no, a grumble or a cheer. The text
still carries the story. Status: **set aside on 2026-12-29**, after stand-in recordings were made. Not in the game.

## How a voice is picked

- **Who they are** picks one of a few voices that everybody in Egypt shares: old man, commander, scribe, big man, woman.
  A voice can belong to a face from the [forty faces](https://github.com/mirohanna94/Ma-at/tree/claude/project-thread-pdt8vg/ideas/forty-faces),
  and several faces can share one.
- **The brave and timid slider** picks the bold or the timid way of saying it. Everybody leans one way, so there is no
  third version.
- **Mood** is one of the five the faces have: calm, pleased, angry, afraid, hurt.
- Idea, not built: a guarded person who is angry sounds calm, in the same way that some faces lie. It needs no recordings.

That makes 50 short lines for each voice. A grumble exists only for angry, afraid and hurt, and a cheer only for calm and
pleased. The words are in `tools/voices/lines.json`. The family list calls the player neither "Pharaoh" nor "my lord".

## Replacing them with an actor

Each line is its own file: `<voice>/<bold or timid>/<mood>-<line>.mp3`, such as `scribe/timid/afraid-hello.mp3`. Put the
actor's file in the same place under the same name. Nothing else changes.

## Making them again

```
python3 -m venv voices && voices/bin/pip install kokoro-onnx pyworld scipy sherpa-onnx "setuptools<80"
voices/bin/python tools/voices/make-voices.py <Kokoro files> <recordings> [voice ...]
voices/bin/python tools/voices/check-voices.py <whisper base.en> <recordings> [voice ...]
voices/bin/python tools/voices/pack-page.py <recordings> <page folder>
```

It all runs on your own computer and sends nothing anywhere. It needs `ffmpeg`, and these downloads:

- `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the `model-files-v1.0` release of `thewh1teagle/kokoro-onnx`
- `sherpa-onnx-whisper-base.en` from the `asr-models` release of `k2-fsa/sherpa-onnx`, only for the check

## Whose voices these are

- The speech tool is Kokoro 82M, version 1.0, under the Apache 2.0 licence, which allows use in a public game.
- Each voice is a mix of three of Kokoro's voices, then changed in pitch and body, so that it is nobody's own.
- Its makers say they trained it only on public domain and openly licensed recordings and on speech from other companies'
  computer voices, with no cloned voices. That is their word; nobody here has checked it.
- If these ever ship, credit Kokoro, and the two Creative Commons recordings it learned from: Koniwa (CC BY 3.0) and
  SIWIS (CC BY 4.0).
