// Plays the hymns and the war music, and all the small sounds.
import {
  audio,
  bell,
  choir,
  clap,
  drum,
  echo,
  flute,
  horn,
  music,
  noteHz,
  pluck,
  setAudio,
  setEcho,
  setMusic,
  sistrum,
  tabla,
  warDrum,
  warNoteHz,
} from "./instruments.js";
import { makePlaylist } from "./playlist.js";
import { HYMN_ORDER, HYMNS, NOTE_STEPS, WAR_ARRANGEMENT, WAR_TUNE } from "./songs.js";

let musicOn = true;
let mood = "river";
let nextBeat = 0;
let timer;
const WAR_STEP = 60 / 112 / 2;
const WAR_BAR = WAR_STEP * 4;
export let warGain;
let warBar = 0;
let warNext = 0;
let playing = [];
const playlist = makePlaylist(HYMN_ORDER);
const CROSSFADE = 5.5;

export const sound = {
  start() {
    if (audio) {
      audio.resume();
      return;
    }
    try {
      setAudio(new (window.AudioContext || window.webkitAudioContext)());
    } catch {
      return;
    }
    setMusic(audio.createGain());
    music.gain.value = musicOn ? 0.62 : 0;
    const compressor = audio.createDynamicsCompressor();
    music.connect(compressor);
    compressor.connect(audio.destination);
    setEcho(audio.createConvolver());
    const length = audio.sampleRate * 2.2;
    const buffer = audio.createBuffer(2, length, audio.sampleRate);
    for (let i = 0; i < 2; i++) {
      const samples = buffer.getChannelData(i);
      for (let j = 0; j < length; j++) {
        samples[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / length, 2.6);
      }
    }
    echo.buffer = buffer;
    const volume = audio.createGain();
    volume.gain.value = 0.2;
    echo.connect(volume);
    volume.connect(music);
    warGain = audio.createGain();
    warGain.gain.value = 0.8;
    warGain.connect(music);
    nextBeat = audio.currentTime + 0.25;
    timer = setInterval(schedule, 90);
  },
  mode(n) {
    if (n === mood) {
      return;
    }
    const volume = warGain;
    if (volume) {
      const currentTime = audio.currentTime;
      volume.gain.cancelScheduledValues(currentTime);
      volume.gain.setTargetAtTime(n === "war" ? 0.8 : 0, currentTime, n === "war" ? 0.05 : 0.35);
    }
    mood = n;
  },
  get on() {
    return musicOn;
  },
  toggle() {
    musicOn = !musicOn;
    if (music) {
      music.gain.linearRampToValueAtTime(musicOn ? 0.62 : 0, audio.currentTime + 0.15);
    }
    return musicOn;
  },
  hush(on) {
    if (audio) {
      if (on) {
        audio.suspend();
      } else {
        audio.resume();
      }
    }
  },
  sfx(hidden) {
    if (!audio || !musicOn || audio.state !== "running") {
      return;
    }
    const at = audio.currentTime + 0.005;
    if (hidden === "pick") {
      pluck(noteHz("A"), at, 0.3, 0.7);
    }
    if (hidden === "drop") {
      drum(at, 0.35, 120);
      pluck(noteHz("D"), at, 0.2, 0.6);
    }
    if (hidden === "stick") {
      for (let i = 0; i < 5; i++) {
        clap(at + i * 0.05 + Math.random() * 0.03, 0.35);
        drum(at + i * 0.05, 0.16, 300 + Math.random() * 160);
      }
    }
    if (hidden === "hop") {
      pluck(noteHz(["D", "E", "F", "G", "A"][(Math.random() * 5) | 0]), at, 0.13, 0.7);
    }
    if (hidden === "page") {
      clap(at, 0.12);
    }
    if (hidden === "good") {
      ["D", "F", "A", "C5"].forEach((item, index) => pluck(noteHz(item), at + index * 0.08, 0.4, 0.7));
    }
    if (hidden === "bad") {
      ["F", "E", "C", "A3"].forEach((item, index) => pluck(noteHz(item, -1), at + index * 0.13, 0.45, 0.4));
    }
    if (hidden === "pass") {
      drum(at, 0.5, 70);
      clap(at + 0.05, 0.12);
      clap(at + 0.2, 0.09);
    }
    if (hidden === "heavy") {
      drum(at, 0.7, 44);
    }
    if (hidden === "clash") {
      clap(at, 0.16);
      drum(at, 0.12, 260 + Math.random() * 380);
    }
    if (hidden === "arrows") {
      for (let i = 0; i < 4; i++) {
        clap(at + i * 0.045, 0.05);
      }
    }
    // The festival of drunkenness: a drum of skin under the fingers, and a rattle.
    if (hidden === "skinDrum") {
      drum(at, 0.4, 150);
    }
    if (hidden === "skinDrumRim") {
      drum(at, 0.16, 310);
    }
    if (hidden === "rattle") {
      clap(at, 0.09);
      clap(at + 0.06, 0.06);
    }
    if (hidden === "horn") {
      horn(warNoteHz("G", -1, 0), at, 1.5, 0.14);
    }
    if (hidden === "gong") {
      drum(at, 0.8, 55);
      [1, 2.4, 3.9].forEach((item, index) => {
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.value = 110 * item;
        volume.gain.setValueAtTime(0.16 / (index + 1), at);
        volume.gain.exponentialRampToValueAtTime(0.001, at + 3);
        tone.connect(volume);
        volume.connect(music);
        volume.connect(echo);
        tone.start(at);
        tone.stop(at + 3);
      });
    }
  },
  get ac() {
    return audio;
  },
  _: {
    SONG: HYMNS,
    H: NOTE_STEPS,
    tick: schedule,
    get players() {
      return playing;
    },
  },
};

function playWarTune(startAt, voice, shift = 0, octave = 0) {
  let time = startAt;
  WAR_TUNE.forEach(([note, beats, ornament], index) => {
    const length = beats * WAR_STEP;
    if (note) {
      const play = (note2, at, length2, y) =>
        voice === "choir"
          ? choir(warNoteHz(note2, octave, shift), at, length2, 0.5, y)
          : horn(warNoteHz(note2, octave + 1, shift), at, length2, 0.1);
      if (ornament === "t") {
        play(note, time, length * 0.56);
        const ornamentNote = {
          G: "Fs",
          Bb: "An",
        }[note];
        const quick = length * 0.11;
        [ornamentNote, note, ornamentNote, note].forEach((item, index2) =>
          play(item, time + length * 0.56 + index2 * quick, quick * 0.9, 1),
        );
      } else {
        if (ornament === "g") {
          play("E", time, 0.07);
          play(note, time + 0.07, length - 0.09, 1);
        } else {
          play(note, time, length * 0.94);
        }
      }
    }
    time += length;
  });
}

function scheduleWar(until) {
  for (
    (!warBar || warBar < audio.currentTime - 0.5) && ((warBar = audio.currentTime + 0.12), (warNext = 0));
    warBar < until;
  ) {
    const [parts, drums, strings] = WAR_ARRANGEMENT[warNext < 11 ? warNext : 3 + ((warNext - 3) % 8)];
    const barStart = warBar;
    const half = WAR_STEP / 2;
    for (const part of parts) {
      if (part === "c") {
        playWarTune(barStart, "choir");
      } else if (part === "h") {
        playWarTune(barStart, "horn");
      } else {
        playWarTune(barStart, "horn", 5);
      }
    }
    if (drums > 1) {
      choir(warNoteHz("C", -1), barStart, WAR_BAR * 4 - 0.1, 0.2);
    }
    for (let i = 0; i < 4; i++) {
      const barTime = barStart + i * WAR_BAR;
      const wobble = () => Math.random() * 0.012;
      warDrum(barTime, 0.62);
      if (drums > 0) {
        warDrum(barTime + half * 6, 0.3, 70);
      }
      if (drums > 1) {
        warDrum(barTime + half * 3, 0.34, 64);
        tabla(barTime + half * 4, 0.3);
        tabla(barTime + half * 7, 0.16);
      }
      if (drums > 2) {
        for (const step of [1, 2, 5]) {
          tabla(barTime + half * step + wobble(), 0.12);
        }
        if (i === 3) {
          for (let j = 0; j < 6; j++) {
            tabla(barTime + half * (5 + j * 0.5), 0.12 + j * 0.05);
          }
        }
      }
      if (strings > 0) {
        sistrum(barTime, 0.55, i === 0);
        sistrum(barTime + half * 4, 0.34);
        sistrum(barTime + half * 6, 0.3);
      }
      if (strings > 1) {
        sistrum(barTime + half * 2, 0.24);
      }
      if (strings > 2) {
        sistrum(barTime + half * 7, 0.2);
      }
      if (drums > 1 || strings > 0) {
        for (let j = 0; j < 8; j++) {
          if (j !== 1 && j !== 5) {
            bell(barTime + half * j, j % 4 ? 0.3 : 0.6, j % 4 === 0);
          }
        }
      }
    }
    warBar += WAR_BAR * 4;
    warNext++;
  }
}

function queueHymn(name, at, fade) {
  const hymn = HYMNS[name];
  const beatLength = hymn.e * (mood === "hall" ? 1.35 : mood === "harvest" ? 0.9 : 1);
  playing.push({
    k: name,
    s: hymn,
    e: beatLength,
    i: 0,
    at,
    beat: 0,
    pass: 0,
    from: at,
    fade,
    end: at + hymn.len * hymn.x * beatLength,
    out: 0,
  });
}

function hymnVolume(hymn, at) {
  return (
    (hymn.fade ? Math.min(1, 0.1 + (0.9 * (at - hymn.from)) / CROSSFADE) : 1) *
    (hymn.out ? Math.max(0, 1 - (at - hymn.out) / CROSSFADE) : 1)
  );
}

// One note of a tune, on whichever instrument carries this round. The flute sings above the harp's range, with only a
// faint harp under it, so it is heard on small speakers. The lyre is a lower, darker harp.
function playLead(lead, noteName, at, length, loudness) {
  if (lead === "flute") {
    flute(noteHz(noteName, 1), at, length, 0.13 * loudness, 0.5);
    pluck(noteHz(noteName, -1), at, 0.07 * loudness);
  } else if (lead === "lyre") {
    pluck(noteHz(noteName, -1), at, 0.29 * loudness, 0.45);
    pluck(noteHz(noteName), at + 0.015, 0.07 * loudness, 0.7);
  } else {
    pluck(noteHz(noteName), at, 0.42 * loudness, 0.6);
    pluck(noteHz(noteName, -1), at + 0.02, 0.13 * loudness, 0.4);
  }
}

function schedule() {
  if (!audio || audio.state !== "running") {
    return;
  }
  const currentTime = audio.currentTime;
  const until = currentTime + 0.35;
  if (mood === "war") {
    playing = [];
    nextBeat = currentTime + 0.6;
    scheduleWar(until);
    return;
  }
  if (warBar) {
    warBar = 0;
    nextBeat = currentTime + 0.9;
  }
  if (!playing.length) {
    queueHymn(mood === "hall" ? "golgotha" : playlist.current, nextBeat, 0);
  }
  const hymn = playing[playing.length - 1];
  if (mood === "hall" && hymn.k !== "golgotha" && !hymn.out) {
    hymn.out = until;
    queueHymn("golgotha", until, 1);
  } else if (!hymn.out && hymn.end - CROSSFADE < until) {
    hymn.out = hymn.end - CROSSFADE;
    queueHymn(mood === "hall" ? "golgotha" : playlist.next(), hymn.out, 1);
  }
  for (const hymn2 of playing) {
    while (hymn2.at < until && !(hymn2.out && hymn2.at > hymn2.out + CROSSFADE)) {
      const [noteName, beats] = hymn2.s.t[hymn2.i];
      const where = hymn2.at;
      const beatLength = hymn2.e;
      const noteLength = beats * beatLength;
      const loudness = hymnVolume(hymn2, where);
      if (noteName && loudness > 0.02) {
        if (mood === "hall") {
          flute(noteHz(noteName, -1), where, noteLength, 0.13 * loudness);
        } else if (hymn2.s.lead) {
          playLead(hymn2.s.lead[hymn2.pass % hymn2.s.lead.length], noteName, where, noteLength, loudness);
        } else if (hymn2.pass % 2 || hymn2.k === "trisagion") {
          playLead("flute", noteName, where, noteLength, loudness);
        } else {
          pluck(noteHz(noteName), where, 0.42 * loudness, 0.6);
          if (mood === "flood") {
            pluck(noteHz(noteName, -1), where + 0.02, 0.13 * loudness, 0.4);
          }
        }
      }
      if (!hymn2.out || where < hymn2.out + CROSSFADE * 0.5) {
        for (
          let nextWhole = Math.ceil(hymn2.beat / 2 - 1e-6) * 2;
          nextWhole < hymn2.beat + beats - 1e-6;
          nextWhole += 2
        ) {
          const at = where + (nextWhole - hymn2.beat) * beatLength;
          if (
            !playing.some(
              (hymn3) => hymn3 !== hymn2 && hymn3.from > hymn2.from && where > hymn3.from + CROSSFADE * 0.5,
            )
          ) {
            if (nextWhole % 4 === 0) {
              const home = nextWhole % 16 === 12 ? hymn2.s.turn || "G" : hymn2.s.home;
              pluck(
                noteHz(home, -1),
                at,
                (mood === "hall" ? 0.36 : 0.26) *
                  (hymn2.fade && where < hymn2.from + CROSSFADE * 0.5 ? 0 : 1) +
                  0.001,
                0.3,
              );
            }
            if (mood === "harvest") {
              drum(at, nextWhole % 4 === 0 ? 0.2 : 0.09, nextWhole % 4 === 0 ? 86 : 140);
              clap(at + beatLength, 0.04);
            }
            if (mood === "hall" && nextWhole % 8 === 0) {
              drum(at, 0.4, 48);
            }
          }
        }
      }
      hymn2.beat += beats;
      hymn2.at += noteLength;
      hymn2.i++;
      if (hymn2.i >= hymn2.s.t.length) {
        hymn2.i = 0;
        hymn2.beat = 0;
        hymn2.pass++;
      }
    }
  }
  playing = playing.filter((hymn2) => !(hymn2.out && currentTime > hymn2.out + CROSSFADE));
}

export function hushWhenHidden() {
  document.addEventListener("visibilitychange", () => sound.hush(document.hidden));
}
