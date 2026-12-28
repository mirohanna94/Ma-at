// What the children come back to you about, months after you decided something with them. `child` is always an id.
import { note } from "../rules/chronicle.js";
import { catFromTheWall } from "../rules/cat.js";
import { addLove, answer, shiftTraits, whoIs } from "../rules/family.js";
import { comeBackLater, onLater } from "../rules/later.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";

// Something you can say: how the child takes it, and what else it does.
const option = (child, t, mood, text, love, more = {}) => ({
  t,
  ...(more.costs && {
    sub: "Costs " + more.costs.size + " " + more.costs.of,
    ok: () => state[more.costs.of] >= more.costs.size,
  }),
  f: () => {
    if (more.costs) {
      state[more.costs.of] -= more.costs.size;
    }
    addLove(child, love);
    if (more.tr) {
      shiftTraits(child, ...more.tr);
    }
    if (more.effect) {
      more.effect();
    }
    return answer(mood, text, more.opts && { opts: more.opts });
  },
});

// Skipped if the child has died, or doesn't live at home any more.
const withChild = (tell) => (facts) => {
  const child = state.kids.find((item) => item.id === facts.child && item.at === "home");
  return child ? { who: whoIs(child), ...tell(child, facts) } : null;
};

const scene = (mood, text, opts) => ({ mood, text, opts });

const stories = {
  stableFather: (child) =>
    scene(
      "hurt",
      "The stable boy’s father came to the gate today. He wants him to come home, because there’s nobody to help him with the nets, and he cried when he asked for him. I don’t know if I’m supposed to believe him.",
      [
        option(
          child,
          "Let the boy decide.",
          "calm",
          "He thought about it all day while he brushed the horses. He’s going to help with the nets in the mornings and come back here to sleep, and if his father hits him again he’s going to tell me, and I’m going to tell you.",
          6,
        ),
        option(
          child,
          "Tell the father that the boy is staying here.",
          "calm",
          "I told him. The boy’s glad about it, I think, but he keeps asking me who’s going to cook for his father now.",
          2,
        ),
        option(
          child,
          "A son belongs with his father.",
          "hurt",
          "He went with him. He didn’t look back, and he didn’t say goodbye to the grey horse.",
          -6,
          { effect: () => comeBackLater("stableBoyReturns", [1, 3], { child: child.id }) },
        ),
      ],
    ),

  stableBoyReturns: (child) =>
    scene(
      "hurt",
      "The stable boy’s back. He walked here in the night by himself, and he’s got a cut over his eye, and he hasn’t said a word to me. He just went in to the grey horse and shut the door. You were the one who said that he should go home.",
      [
        option(
          child,
          "I was wrong. He won’t ever have to go back.",
          "calm",
          "I’ll tell him that you said so. I think that he’d like it better if you came and told him, but only if you’ve got time.",
          9,
          { tr: [0, -1] },
        ),
        option(
          child,
          "Did he do something to make his father angry?",
          "angry",
          "He dropped a net. That’s what he did.",
          -7,
        ),
      ],
    ),

  granaryNumber: (child) => {
    const stolen = random() < 0.5;
    const believed = stolen
      ? option(
          child,
          "Have the one with the new house brought here.",
          "pleased",
          "They’ve found it! It was in his second house, piled up to the ceiling, and they’re carrying it all back now. He told them that he’d only borrowed it. The scribes want to know if I’d like to count it as it comes in.",
          6,
          {
            effect: () => {
              state.grain += 6;
              note(child.n + " caught somebody stealing from the granary.", "good");
            },
          },
        )
      : option(
          child,
          "Then have the wall mended, before we lose any more.",
          "pleased",
          "They’ve done it, and they let me press my hand into the mud while it was still wet. The old man says that if I hadn’t counted, nobody would have known until there was nothing left behind it.",
          6,
          { effect: () => (state.grain += 3) },
        );
    return scene(
      "afraid",
      "Do you remember the number that I wrote on the granary wall? I went back to look, and there’s less in there than there ought to be, even after I’ve taken away all the bread that was given out. I counted it three times before I came to you.",
      [
        option(
          child,
          "Who has the key?",
          "calm",
          stolen
            ? "There are only two keys. The old man has one of them, and he cried when I showed him the number. The other one belongs to a man who’s just bought himself a second house."
            : "Only the old man. He came with me to look, and we found a crack at the bottom of the wall where the damp gets in. Everything near it has gone black, and it smells horrible.",
          4,
          { opts: [believed] },
        ),
        option(
          child,
          "You must have made a mistake with the counting.",
          "hurt",
          "I counted it three times. But all right, if you say so.",
          -7,
          { effect: () => (state.grain = Math.max(0, state.grain - 5)) },
        ),
      ],
    );
  },

  bowmaker: (child) =>
    random() < 0.6
      ? scene(
          "pleased",
          "The bowmaker’s finished a bow! It’s the first one that he’s made since he came here, and his hands hardly shook at all. He won’t let me try it, because he says that you ought to have the first one.",
          [
            option(
              child,
              "I’ll come down now, and he can watch me shoot it.",
              "pleased",
              "You missed, but he didn’t mind at all. He told Tiy that he’d made a bow for the pharaoh, and she said that she already knew that, because she’d told him that he would.",
              7,
            ),
            option(
              child,
              "Tell him that I’d like you to have it.",
              "pleased",
              "Really? He says that in that case he’ll have to make it shorter. He’s already measuring my arms.",
              8,
            ),
          ],
        )
      : scene(
          "hurt",
          "The bowmaker’s gone. He left in the night, and he took his tools with him, but he didn’t take Tiy. She woke up in my room and he wasn’t there. The guard saw him walking down towards the harbour.",
          [
            option(
              child,
              "Send somebody to bring him back.",
              "hurt",
              "They found him, but he wouldn’t come. He asked them not to tell Tiy where he was. So I told her that he’d gone up the river to look for good wood, and now I’ve lied to her.",
              3,
              { effect: () => comeBackLater("bowmakerReturns", [6, 9], { child: child.id }) },
            ),
            option(
              child,
              "Then Tiy will live here with us.",
              "calm",
              "I’ve already told her that she could. She’s put his sandals next to the door, so that he’ll find them if he comes.",
              8,
              { effect: () => comeBackLater("bowmakerReturns", [6, 9], { child: child.id }) },
            ),
          ],
        ),

  bowmakerReturns: (child) =>
    scene(
      "afraid",
      "Tiy’s father is at the gate. He says that he hasn’t had any wine since the last new year, and he held out his hands to show me. He’s asking if he can see her. She heard his voice, and she’s hiding behind the door.",
      [
        option(
          child,
          "Ask Tiy what she wants to do.",
          "calm",
          "She stayed there for a long time. Then she picked up his sandals and took them out to him, and she stood and watched while he put them on. He’s coming again tomorrow.",
          8,
        ),
        option(
          child,
          "He left her once. He won’t have the chance to do it again.",
          "hurt",
          "I told him. He said that he understood it, and he asked me to give her this. It’s a very small bow. What should I say to her?",
          -3,
          {
            opts: [
              option(
                child,
                "Tell her the truth, and give her the bow.",
                "calm",
                "She didn’t cry. She asked me which way he’d gone, and then she ran.",
                5,
              ),
              option(
                child,
                "Don’t tell her that he came.",
                "hurt",
                "She already knows that he came. She was behind the door.",
                -6,
                { tr: [0, 0, 0, 0, 1] },
              ),
            ],
          },
        ),
      ],
    ),

  figTrees: (child) =>
    scene(
      "calm",
      "I went to see the fig trees, and they’re as high as my knee now. But one of the men has kept some of his vines, behind the wall where nobody would look, and he showed them to me. He said that his grandfather had planted them. I think that he thought I’d say it was all right.",
      [
        option(
          child,
          "And what did you say to him?",
          "calm",
          "I said that I’d have to think about it. I still don’t want there to be any wine. But I didn’t want him to dig them up either, when I saw him looking at them.",
          4,
          {
            opts: [
              option(
                child,
                "He could keep them for the grapes, and make no wine.",
                "pleased",
                "I never thought of that! He sent you a basket of them, and he’s put raisins in with them, and he says that he won’t press a single one.",
                6,
              ),
              option(
                child,
                "You asked me for this law. You can’t change it for one man because you like him.",
                "hurt",
                "I know that. He dug them up himself, and I stayed there and helped him, because I thought that I should have to.",
                1,
                { tr: [0, 1] },
              ),
            ],
          },
        ),
        option(
          child,
          "Leave him alone. It’s only a few vines.",
          "hurt",
          "That’s what the bowmaker used to say. He said that it was only a few cups.",
          -4,
        ),
      ],
    ),

  bekParents: (child) =>
    random() < 0.45
      ? scene(
          "pleased",
          "Bek’s mother has come! She’d been asking for him on every boat in the harbour, and somebody told her that he was living with the pharaoh, and she thought that they were making fun of her. His father’s still working up the river. She wants to take Bek home, but they haven’t got a home.",
          [
            option(
              child,
              "Find them a house near the harbour.",
              "pleased",
              "It’s got a roof that you can sleep on, and you can see the big boat from there. Bek says that I can come whenever I like, and that I don’t have to ask at the gate.",
              10,
              { costs: { of: "gold", size: 1 } },
            ),
            option(
              child,
              "He belongs with her, wherever that is.",
              "hurt",
              "I know that he does. They’re going up the river tomorrow, to look for his father. He gave me his best stone, and I couldn’t think of anything good enough to give him.",
              -1,
            ),
          ],
        )
      : scene(
          "hurt",
          "There’s a boatman here who comes from Kush, and he knew Bek’s mother and father. He says that they both died of a fever, before Bek ever came to live with us. He told me, and he hasn’t told Bek. What am I supposed to do?",
          [
            option(
              child,
              "We’ll go and tell him now, you and I.",
              "hurt",
              "He said that he’d known it for a long time. He only went on going down to the boat in the mornings because he didn’t know what he’d do if he stopped.",
              11,
              { tr: [0, 0, 0, 0, -1] },
            ),
            option(
              child,
              "Don’t tell him yet. Let him be happy for a while.",
              "hurt",
              "He’s down there again this morning, waiting for them. I can see him from the window.",
              -2,
              { effect: () => comeBackLater("bekFindsOut", [1, 3], { child: child.id }) },
            ),
          ],
        ),

  bekFindsOut: (child) =>
    scene(
      "hurt",
      "Bek knows. The boatman came back, and he thought that somebody had already told him, so he said that he was sorry about his mother. Then Bek asked me if I’d known about it, and I said yes. He won’t talk to me now.",
      [
        option(
          child,
          "It was my idea to wait. I’ll go and tell him that.",
          "calm",
          "He listened to you. Afterwards he came and sat next to me, and he said that if I ever find out something like that again, I’m to tell him the same day. I’ve promised.",
          10,
        ),
        option(
          child,
          "He’ll come round in time.",
          "hurt",
          "He’s taken his blanket back to the boat. I don’t think that he’s going to come round.",
          -9,
        ),
      ],
    ),

  nursesSong: (child) =>
    scene(
      "calm",
      "Do you remember Nurse’s brother, who came from Abydos? He’s sent me a letter, and it’s the rest of the song! Their mother used to sing it to both of them. He says that Nurse never liked the end, so she always stopped before she got to it.",
      [
        option(
          child,
          "What happens at the end?",
          "hurt",
          "The crocodile lets the boy go home, but when he gets there he’s been away so long that nobody knows who he is. ... I think that I’ll stop where she did as well, if I ever sing it to somebody.",
          6,
        ),
        option(
          child,
          "We should send something back to him.",
          "pleased",
          "I’ve thought of that already. I’m going to write down everything I can remember that she ever said to me, and he can have it read to him a little bit at a time.",
          7,
        ),
      ],
    ),

  whyYouOrderedIt: (child) =>
    scene(
      "calm",
      "You told me that you’d given that order without being sure, and I said that you could tell me why when you’d thought about it. Have you thought about it?",
      [
        option(
          child,
          "I was afraid of what would happen if I waited until I was sure.",
          "calm",
          "I thought that it might be that. I’d be afraid too. But I think that if it’s ever me, I’m going to have somebody whose only work is to ask me if I’m sure.",
          8,
          { tr: [0, -1] },
        ),
        option(
          child,
          "I was angry, and there was nobody there who would stop me.",
          "hurt",
          "I’d have stopped you, if you hadn’t sent me away. ... I’d have tried to.",
          6,
          { tr: [-1] },
        ),
        option(
          child,
          "I’d hoped that you’d forgotten about it.",
          "hurt",
          "I tried to. I don’t go up on the roof any more.",
          -6,
          { tr: [0, 0, 0, 0, 1] },
        ),
      ],
    ),

  catByTheWall: (child, { cat }) =>
    scene(
      "calm",
      "There’s a cat that comes and sits on the wall, just above the place where we put " +
        cat +
        ". It’s a different colour, and it’s much fatter, so I know that it isn’t the same one. But it comes every day. Do you think that it knows?",
      [
        ...(state.cat
          ? []
          : [
              option(
                child,
                "I don’t know. You could ask it if it would like to come inside.",
                "pleased",
                "It didn’t want to be carried, but when I walked away it came after me. I’m not going to call it " +
                  cat +
                  ". It can have a name of its own.",
                8,
                { effect: () => catFromTheWall(child) },
              ),
            ]),
        option(
          child,
          "I think that it only likes the wall, because the sun comes there first.",
          "calm",
          "That’s why we chose it. ... I’m going to leave it something to eat anyway.",
          3,
        ),
        option(
          child,
          "Do you still think about " + cat + "?",
          "calm",
          "Not every day. I forgot for a whole week, and then I felt bad about it, and then I thought that " +
            cat +
            " used to forget about me for a whole week as well, whenever there was fish.",
          6,
        ),
      ],
    ),

  catForgotten: (child, { cat }) =>
    scene(
      "hurt",
      "I asked the servants where they’d put " +
        cat +
        ", because I wanted to take some flowers. None of them could remember. Then one of them told me that they hadn’t known it was important, and she wouldn’t say any more than that.",
      [
        option(
          child,
          "I ought to have gone with you myself. I’m sorry.",
          "hurt",
          "You could come now. I thought that we could choose a place, and say that it’s there. It wouldn’t really be true, but there would be somewhere to go.",
          9,
        ),
        option(
          child,
          "It was a long time ago now.",
          "hurt",
          "It wasn’t a long time for me. I know that they won’t do that with people. They won’t, will they?",
          -6,
          { tr: [1] },
        ),
      ],
    ),

  songHeard: (child) =>
    scene(
      "pleased",
      "I heard somebody singing my song at the harbour! It was the one about you. I don’t know how they learned it, unless it was from the governors, because they were listening outside the door. They’ve changed the part about your nose, and it’s worse now.",
      [
        option(
          child,
          "What do they sing about it?",
          "pleased",
          "I’m not going to tell you all of it. But in their one, the boat turns round when you look the other way. They were all laughing, and I don’t think that they were being unkind.",
          5,
        ),
        option(
          child,
          "Then you’ll have to teach them how it really goes.",
          "pleased",
          "I went back and I did! The boatmen say that they’ll sing it all the way to Kush now, so everybody there is going to know about your nose. I hope that you don’t mind.",
          7,
        ),
      ],
    ),
};

onLater(Object.fromEntries(Object.entries(stories).map(([name, tell]) => [name, withChild(tell)])));
