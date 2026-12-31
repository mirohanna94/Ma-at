// Two guilds that want the same logs (src/events/acacia-wanted.js).
export const WANTED = {
  open: "There are {logs} logs of acacia in your store, Pharaoh, and I’ve been to look at them twice this week. So has the master of the smiths. We were very polite to each other. If one of my boats opens up, I’ll need twenty of those logs to close her. If the smiths go on as they are, there won’t be twenty. I’m not saying that he’s wrong to want them. I’m asking you whose they are.",
  smith: "What does the smith say?",
  smithSays:
    "He says that a boat might need it one day, Pharaoh, and I say that my fire needs it this morning. With acacia under it I get more out of every bar. With dung cakes I get smoke. In a quiet year you could live with smoke, I suppose. If anybody ever marches on us, I don’t think you’ll want to be told that the spears are late because we’re saving the wood for a boat.",
  boats: "Keep twenty logs for the boats. The furnaces get the rest.",
  boatsAnswer:
    "Thank you, Pharaoh. I’ll have them stacked by themselves, with a boy sitting on top. He’s a big boy.",
  furnaces: "The furnaces come first.",
  furnacesAnswer:
    "Then I’ll look after what I’ve got, Pharaoh, and I’ll hope for a gentle river. If one of them does open up, I’ll have to come back and ask you for cedar.",
};

export const AT_WAR = {
  open: "I’ve heard who’s coming, Pharaoh. Everybody has. There are twenty logs of acacia in your store with a boy sitting on them, because they’re being kept for the boats. I could have them burning by tonight. I can’t promise you that a few more spears will decide it. I only know that nobody ever stood on a wall and wished that he had fewer.",
  burn: "Burn them. The boats can wait until this is over.",
  burnAnswer: "I’ll send for them now, Pharaoh. And I’ll find the boy something else to sit on.",
  keep: "No. We’ll need the boats as well.",
  keepAnswer:
    "Then I’ll make do with dung cakes, Pharaoh, and the spears will be what they’ll be. I’ve said what I came to say.",
};

export const AT_PEACE = {
  open: "It’s been quiet for a while, Pharaoh, so I thought that I’d come and ask. You let the smiths have the boats’ wood when the enemy was on the way, and nobody in my guild said a word against it. But the smiths have got used to it. Could we have our twenty logs back, before I’ve got a boat with a hole in her and nothing to put in it?",
  yes: "Yes. Keep twenty for the boats again.",
  yesAnswer: "I’ll tell the boy, Pharaoh. He’s missed it.",
  no: "Not yet. I want more spears first.",
  noAnswer: "Then I won’t ask again, Pharaoh. You know where we are.",
};
