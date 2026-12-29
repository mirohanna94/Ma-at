// Movement that is placed by hand, moment by moment, as an animator does it. Each number that moves has moments of its own,
// so that the hips can lead and the arms can follow. Between two moments a number goes smoothly, without swinging past either.

function slopes(moments) {
  moments.sort((one, other) => one.at - other.at);
  moments.forEach((moment, i) => {
    const before = moments[i - 1];
    const after = moments[i + 1];
    moment.slope = 0;
    if (!before || !after) {
      return;
    }
    // How fast it passes this moment: not at all where it turns back, so that it never goes further than asked.
    const [into, out] = [moment.at - before.at, after.at - moment.at];
    const [came, goes] = [(moment.value - before.value) / into, (after.value - moment.value) / out];
    if (came * goes > 0) {
      const [a, b] = [2 * out + into, out + 2 * into];
      moment.slope = (a + b) / (a / came + b / goes);
    }
  });
}

function valueAt(moments, second) {
  const last = moments.length - 1;
  if (second <= moments[0].at) {
    return moments[0].value;
  }
  if (second >= moments[last].at) {
    return moments[last].value;
  }
  let low = 0;
  let high = last;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (moments[middle].at <= second) {
      low = middle;
    } else {
      high = middle;
    }
  }
  const [from, to] = [moments[low], moments[high]];
  const long = to.at - from.at;
  const s = (second - from.at) / long;
  const [s2, s3] = [s * s, s * s * s];
  return (
    (2 * s3 - 3 * s2 + 1) * from.value +
    (s3 - 2 * s2 + s) * long * from.slope +
    (3 * s2 - 2 * s3) * to.value +
    (s3 - s2) * long * to.slope
  );
}

/** `usual` says what can move, as numbers or lists of numbers, and where each is before anything is asked of it. */
export function makeTracks(usual) {
  const tracks = {};
  for (const [name, value] of Object.entries(usual)) {
    tracks[name] = [value].flat().map((number) => ({ usual: number, moments: [] }));
  }
  let ready = true;
  const prepare = () => {
    if (!ready) {
      Object.values(tracks)
        .flat()
        .forEach(({ moments }) => slopes(moments));
      ready = true;
    }
  };
  const one = ({ usual: value, moments }, second) => (moments.length ? valueAt(moments, second) : value);

  const all = {
    // At this second, these numbers. What isn't named goes on from its last moment to its next. `null` in a list leaves
    // that number alone.
    key(second, values) {
      for (const [name, value] of Object.entries(values)) {
        if (!tracks[name]) {
          throw new Error(`Nothing is called ${name}`);
        }
        [value].flat().forEach((number, i) => {
          if (number === null) {
            return;
          }
          const { moments } = tracks[name][i];
          const same = moments.find((moment) => Math.abs(moment.at - second) < 1e-4);
          if (same) {
            same.value = number;
          } else {
            moments.push({ at: second, value: number, slope: 0 });
          }
        });
      }
      ready = false;
      return all;
    },
    read(second, out = {}, names = Object.keys(tracks)) {
      prepare();
      for (const name of names) {
        const parts = tracks[name];
        if (Array.isArray(usual[name])) {
          out[name] ??= [];
          parts.forEach((part, i) => {
            out[name][i] = one(part, second);
          });
        } else {
          out[name] = one(parts[0], second);
        }
      }
      return out;
    },
    // For something that goes round and round: whatever has nothing to do at the beginning is there as it will be at the
    // `end`, and between these two seconds it comes to where its own movements begin.
    beginAsItEnds(end, from, to) {
      prepare();
      for (const part of Object.values(tracks).flat()) {
        const [first] = part.moments;
        if (first && first.at > to) {
          const value = one(part, end);
          part.moments.push({ at: 0, value }, { at: from, value }, { at: to, value: first.value });
        }
      }
      ready = false;
      return all;
    },
    // Stays from one second to the other as it is at the first of them.
    hold(from, to, ...names) {
      const now = all.read(from, {});
      const kept = Object.fromEntries(
        (names.length ? names : Object.keys(tracks)).map((name) => [name, now[name]]),
      );
      return all.key(from, kept).key(to, kept);
    },
  };
  return all;
}
