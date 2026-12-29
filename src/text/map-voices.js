// What people call out from the map, written over their heads. The old priest has his own lines in old-temple.js.
// `months` says when a line fits the work that is shown, `season` in which season, and `when` what must be true.
export const MAP_VOICES = {
  mine: [
    {
      months: [2, 3, 4],
      when: "died",
      t: "We buried my cousin by the well, and the foreman says we’re going back in at noon.",
    },
    {
      months: [4],
      t: "Count the jars again before the donkeys go, because last time the treasurer’s man said we were one short.",
    },
  ],
  copper: [
    {
      months: [3],
      t: "Keep blowing! If the fire drops now, we’ll have to break it all up and start again.",
    },
  ],
  quarry: [
    { months: [2, 3], when: "died", t: "Can we wait until his brother gets here before we move the stone?" },
    { months: [1], t: "Cut along the red line. If it cracks now, we’ve wasted the whole season on it." },
    {
      months: [4],
      t: "Everybody on the ropes! It took us three months to cut this, so don’t let it slide.",
    },
  ],
  site: [
    {
      months: [2, 3],
      when: "died",
      t: "He fell from up there, and they still want the next stone by tonight.",
    },
    {
      months: [1],
      t: "Mind your feet, because this one’s heavier than the last and it won’t stop by itself.",
    },
    { months: [4], t: "Don’t lean on that wall, the paint’s still wet." },
  ],
  ovens: [
    {
      months: [3, 4],
      when: "hungry",
      t: "That’s the last of the flour, and I don’t know what I’m going to tell them tomorrow.",
    },
    {
      months: [4],
      when: "fed",
      t: "There’s enough for everybody, so stop pushing and let the children come first.",
    },
  ],
  canals: [
    {
      months: [1, 2],
      season: 0,
      when: "low",
      t: "The water should be up to my waist here by now, and look, it hardly covers my feet.",
    },
    { months: [1], t: "My father cut these reeds every year, and every year they grew back thicker." },
    { months: [4], t: "Open the gate! My children have been asking me all month when the water’s coming." },
  ],
  vines: [
    {
      months: [4],
      season: 1,
      t: "Leave the green ones alone. My uncle ate a whole bunch of them once and he was sick for two days.",
    },
    { months: [3], season: 2, t: "If you keep eating them, there won’t be any left to tread." },
    {
      months: [4],
      season: 2,
      t: "Hold on to the beam! He fell in last year, and we had to pour it all away.",
    },
  ],
  temple: [
    {
      months: [2],
      season: 0,
      when: "low",
      t: "We’ve brought the god everything that we can carry, and the river still hasn’t reached our fields.",
    },
    {
      months: [2, 3],
      when: "sick",
      t: "My son’s been hot for four days. His name’s Huy, if the god would like to know who I’m asking for.",
    },
    {
      months: [2],
      season: 2,
      t: "We walked for two days to see him, and my daughter slept through all of it.",
    },
  ],
  memorial: [
    {
      months: [1, 2],
      when: "mourning",
      t: "He told me that he’d be home before the harvest, and I still put his bowl out in the evening.",
    },
    {
      months: [3, 4],
      when: "mourning",
      t: "They’ve cut his name at the end of the row, because he was the youngest. He always hated being last.",
    },
    {
      months: [2],
      season: 2,
      when: "remembering",
      t: "I bring him bread and beer every year, and every year the children ask me what he was like.",
    },
  ],
  barracks: [
    {
      months: [1],
      t: "I hit it the way you showed me, and now the spear’s stuck. Can somebody pull it out?",
    },
    { months: [4], t: "Keep in step, the pharaoh can see us from there." },
  ],
};

export const QUARREL_VOICE = (city) =>
  `Keep those men from ${city} away from us, or I can’t answer for what happens.`;
