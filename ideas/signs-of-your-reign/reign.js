// The sample reign that "Watch" plays: orders by year, until the player changes one.
const REIGN = (() => {
  const row = (f, mine, army) => ({ fields: Array.from({ length: 6 }, (_, i) => f.includes(i)), mine, army });
  return [
    row([0, 1, 2], 0, 0),          // 1
    row([0, 1, 2, 3], 1, 0),       // 2
    row([0, 1, 2, 3, 4], 1, 0),    // 3
    row([0, 1, 2, 3, 4, 5], 2, 0), // 4
    row([0, 1, 2, 3, 4, 5], 2, 1), // 5
    row([0, 1, 2], 1, 5),          // 6 the farmers are called to war
    row([0, 1, 2], 0, 5),          // 7
    row([0, 1, 2, 3], 0, 4),       // 8
    row([0, 1, 2, 3, 4], 1, 0),    // 9 home again
    row([0, 1, 2, 3, 4, 5], 1, 0), // 10
  ];
})();
if (typeof module !== "undefined") module.exports = REIGN;
