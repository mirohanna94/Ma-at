// Lets a meeting go on: questions to put to whoever is speaking, and a way to end it.

// Something to ask or say, and what comes back. `does` runs first, and `opts` is what can be asked after that.
export const ask = (t, text, { mood = "calm", who, sub, ok, only, unlike, tags, does, opts } = {}) => ({
  t,
  ...(sub ? { sub } : {}),
  ...(ok ? { ok } : {}),
  only,
  unlike,
  tags,
  f: () => {
    if (does) {
      does();
    }
    return { mood, text, ...(who ? { who } : {}), ...(opts ? { opts } : {}) };
  },
});

export const enough = (t = "Thank you. I’ve heard enough.") => ({ t, f: () => null });
