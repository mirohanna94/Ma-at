// The rules of senet, and how the opponent chooses a move. Battles are played with them too.

export const SAFE_SQUARE = 20;
export const MUD_SQUARE = 17;

export function newMatch(size = 5, rng = Math.random, house = size < 5 ? 13 : 1, lead = 0) {
  const game = {
    n: size,
    at: [[], []],
    off: [0, 0],
    rng,
  };
  for (let i = 0; i < size; i++) {
    game.at[0].push(house + i * 2 + 1 + Math.max(0, lead) * 4);
    game.at[1].push(house + i * 2 + Math.max(0, -lead) * 4);
  }
  return game;
}

export function newBattle(battle, rng = Math.random) {
  const game = newMatch(2, rng, battle.from || 13, battle.lead || 0);
  // How many pieces have to come home to win.
  game.n = battle.needed || game.n;
  if (battle.safe) {
    game.safe = SAFE_SQUARE;
  }
  if (battle.mud) {
    game.mud = MUD_SQUARE;
  }
  return game;
}

export function throwSticks(game) {
  return [0, 0, 0, 0].map(() => (game.rng() < 0.5 ? 1 : 0));
}

export function countSticks(sticks) {
  return sticks.reduce((soFar, item) => soFar + item, 0) || 5;
}

export function isRepeat(count) {
  return count === 1 || count === 4 || count === 5;
}

function holds(game, side, square) {
  return game.at[side].includes(square);
}

function isSafe(game, side, square) {
  return (
    holds(game, side, square) &&
    (square >= 26 ||
      (side === 0 && game.safe === square) ||
      (square > 1 && holds(game, side, square - 1) && square - 1 < 26) ||
      (square + 1 < 26 && holds(game, side, square + 1)))
  );
}

function tryMove(game, side, from, steps) {
  const other = 1 - side;
  if (from === 28) {
    return steps === 3
      ? {
          a: from,
          to: 31,
        }
      : null;
  }
  if (from === 29) {
    return steps === 2
      ? {
          a: from,
          to: 31,
        }
      : null;
  }
  if (from === 30) {
    return {
      a: from,
      to: 31,
    };
  }
  if (from === 26 && steps === 5) {
    return {
      a: from,
      to: 31,
    };
  }
  const to = from + steps;
  if ((game.mud && to === game.mud) || (from < 26 && to > 26) || (holds(game, side, to) && to !== 27)) {
    return null;
  }
  for (let next = from + 1; next + 2 <= Math.min(to, 26); next++) {
    if (
      next + 2 < 27 &&
      holds(game, other, next) &&
      holds(game, other, next + 1) &&
      holds(game, other, next + 2) &&
      to > next + 1
    ) {
      return null;
    }
  }
  for (let next = from + 1; next < to; next++) {
    if (
      holds(game, other, next) &&
      holds(game, other, next + 1) &&
      holds(game, other, next + 2) &&
      next + 2 < 26
    ) {
      return null;
    }
  }
  if (to === 27) {
    let next = 15;
    while (next > 0 && (holds(game, side, next) || holds(game, other, next))) {
      next--;
    }
    return {
      a: from,
      to,
      wash: next,
    };
  }
  return holds(game, other, to)
    ? isSafe(game, other, to)
      ? null
      : {
          a: from,
          to,
          swap: true,
        }
    : {
        a: from,
        to,
      };
}

export function legalMoves(game, side, steps) {
  return game.at[side].map((item) => tryMove(game, side, item, steps)).filter(Boolean);
}

export function applyMove(game, side, move) {
  const index = game.at[side].indexOf(move.a);
  if (move.to === 31) {
    game.at[side].splice(index, 1);
    game.off[side]++;
  } else if (move.wash != null) {
    game.at[side][index] = move.wash;
  } else {
    if (move.swap) {
      game.at[1 - side][game.at[1 - side].indexOf(move.to)] = move.a;
    }
    game.at[side][index] = move.to;
  }
}

export function winner(game) {
  return game.off[0] >= game.n ? 0 : game.off[1] >= game.n ? 1 : -1;
}

export function chooseMove(game, side, steps) {
  const moves = legalMoves(game, side, steps);
  if (!moves.length) {
    return null;
  }
  const other = 1 - side;
  let best = null;
  let bestScore = -1e9;
  for (const move of moves) {
    const after = {
      ...game,
      at: [game.at[0].slice(), game.at[1].slice()],
      off: game.off.slice(),
    };
    applyMove(after, side, move);
    let score = after.off[side] * 40 - after.off[other] * 40;
    for (const square of after.at[side]) {
      score +=
        square +
        (square >= 26 ? 6 : 0) +
        (square < 26 &&
        !isSafe(after, side, square) &&
        after.at[other].some((item) => square - item > 0 && square - item <= 5)
          ? -square * 0.22
          : 0) +
        (isSafe(after, side, square) ? 1.5 : 0);
    }
    for (const square of after.at[other]) {
      score -= square;
    }
    score += game.rng() * 2.5;
    if (score > bestScore) {
      bestScore = score;
      best = move;
    }
  }
  return best;
}
