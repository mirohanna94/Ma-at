// The poems and tales that the scribes' guild brings to the pharaoh, in the order in which they come.
//
// They are real, and the English is too: old translations that are out of copyright, word for word, apart from the
// translators' brackets, notes and spelling mistakes, and "…" where something is left out. Don't modernise them. Where each
// comes from, and what was checked: ideas/written-works/README.md.
//
// `n` is the title, `it` is what people call it in a sentence. A passage is one page of the scroll, from its right end.
// `pull` is what staying with it does to the pharaoh (src/rules/nature.js).
export const WORKS = {
  songs: {
    n: "Songs of Entertainment",
    it: "the love songs",
    passages: [
      {
        key: "sick",
        title: "He pretends to be ill",
        words:
          "I will lie down within,\nBehold, I am sick with wrongs.\nThen my neighbors come in\nTo visit me.\nThis sister of mine cometh with them;\nShe will make a laughing-stock of the physicians;\nShe knoweth mine illness.",
        pull: [0, -0.3],
      },
      {
        key: "door",
        title: "He wishes that he kept her gate",
        words:
          "The villa of my sister\nHath its gates in the midst of the estate; …\nIf I were set as the gatekeeper,\nI should cause her to chide me;\nThen should I hear her voice when she is angry:\nA child before her!",
        pull: [0.2, -0.3],
      },
      {
        key: "cakes",
        title: "She thinks that he has left her",
        words:
          "Behold, honeyed cakes in my mouth.\nThey are turned into salt;\nEven must, that sweet thing,\nIn my mouth is as the gall of a bird!\nThe breath of thy nostrils alone\nIs that which maketh my heart live.",
        pull: [0, -0.4],
      },
      {
        key: "goose",
        title: "She has caught no birds today",
        words:
          "The voice of the wild goose crieth,\nFor she hath taken her bait;\nBut thy love restraineth me,\nI cannot loose it.\nSo I must gather my net together.\nWhat then shall I say to my mother,\nTo whom I come daily\nLaden with wild-fowl?\nI have not laid my net to-day,\nFor thy love hath seized me.",
        pull: [0, -0.4],
      },
    ],
  },
  sailor: {
    n: "The Shipwrecked Sailor",
    it: "the tale of the shipwrecked sailor",
    passages: [
      {
        key: "wave",
        title: "The storm",
        words:
          "I was going to the mines of Pharaoh, and I went down on the sea on a ship … with 150 sailors of the best of Egypt, who had seen heaven and earth, and whose hearts were stronger than lions. … But as we approached the land the wind arose, and threw up waves eight cubits high. As for me, I seized a piece of wood; but those who were in the vessel perished, without one remaining.",
        pull: [-0.3],
      },
      {
        key: "island",
        title: "Three days alone",
        words:
          "A wave threw me on an island, after that I had been three days alone, without a companion beside my own heart. I laid me in a thicket, and the shadow covered me. Then stretched I my limbs to try to find something for my mouth. I found there figs and grapes, all manner of good herbs, berries and grain, melons of all kinds, fishes and birds. Nothing was lacking.",
        pull: [-0.2, 0, -0.2],
      },
      {
        key: "serpent",
        title: "Somebody lives on the island",
        words:
          "Suddenly I heard a noise as of thunder, which I thought to be that of a wave of the sea. The trees shook, and the earth was moved. I uncovered my face, and I saw that a serpent drew near. He was thirty cubits long, and his beard greater than two cubits; his body was as overlayed with gold, and his colour as that of true lazuli.",
        pull: [-0.2, 0, -0.3],
      },
      {
        key: "fear-not",
        title: "What the serpent says to him",
        words:
          "Fear not, fear not, little one, and make not thy face sad. If thou hast come to me, it is God who has let thee live. … Thou shalt press thy infants to thy bosom and embrace thy wife. Thou shalt return to thy house which is full of all good things, thou shalt see thy land, where thou shalt dwell in the midst of thy kindred.",
        pull: [0, -0.4, -0.3],
      },
      {
        key: "punt",
        title: "He offers the serpent a present",
        words:
          "Then he smiled at my speech, because of that which was in his heart, for he said to me, “Thou art not rich in perfumes, for all that thou hast is but common incense. As for me I am prince of the land of Punt, and I have perfumes. … But, when thou shalt depart from this place, thou shalt never more see this isle; it shall be changed into waves.”",
        pull: [0, 0, -0.2, -0.3],
      },
      {
        key: "farewell",
        title: "He goes home",
        words:
          "Farewell, farewell, go to thy house, little one, see again thy children, and let thy name be good in thy town; these are my wishes for thee.",
        pull: [0, -0.4],
      },
    ],
  },
  sinuhe: {
    n: "The Story of Sinuhe",
    it: "the story of Sinuhe",
    passages: [
      {
        key: "hawk",
        title: "The old pharaoh is dead",
        words:
          "The Residence was silenced, the hearts were weakened, the Great Portals were closed, the courtiers crouching on the ground, the people in hushed mourning. … I fled far away, my heart beating, my arms outspread; trembling had fallen on all my limbs. I ran hither and thither to seek a place to hide me, I threw myself amongst the bushes.",
        pull: [0.3],
      },
      {
        key: "thirst",
        title: "Over the border, by night",
        words:
          "Then thirst hasted me on; I was parched, my throat was stopped, and I said, “This is the taste of death.” When I lifted up my heart and gathered strength, I heard a voice and the lowing of cattle. … Behold, he gave me water, and boiled me milk, and I went with him to his camp,—may a blessing be their portion!",
        pull: [-0.2, -0.3],
      },
      {
        key: "goodly-land",
        title: "A chief takes him in",
        words:
          "It was a goodly land; Iaa is its name. Therein were figs and grapes; its wine was more plentiful than water; abundant was its honey, many were its oil-trees, and all fruits were upon its trees; there too was barley and spelt, and cattle of all kinds without end.",
        pull: [0, 0, 0, -0.3],
      },
      {
        key: "champion",
        title: "He is made to fight",
        words:
          "The night long I strung my bow, I made ready my arrows; I made keen my dagger, I furbished my arms. … But thereon I avoided his weapons, and turned aside his arrows to the ground, useless. One drew near to the other and he rushed upon me. I shot at him and my arrow stuck in his neck; he cried out, and fell upon his nose.",
        pull: [-0.5, 0.2],
      },
      {
        key: "born",
        title: "He has grown old there",
        words:
          "Having left my land in rags, now I shine in fine linen. … May I be restored to the Residence; favor me that I may see the place in which my heart dwelleth. Behold how great a thing is it that my body should be embalmed in the land where I was born!",
        pull: [0, -0.2, -0.5],
      },
      {
        key: "letter",
        title: "The pharaoh writes to him",
        words:
          "Leave the riches that thou hast, and in the abundance of which thou livest. … But day by day, behold, thou growest old; thy vigor is lost; thou thinkest on thy day of burial. … Thou shalt not die in a strange land, nor be buried by the Amu; thou shalt not be put in a sheepskin, thou shalt be well regarded.",
        pull: [0, -0.5, -0.2],
      },
      {
        key: "home",
        title: "He is home",
        words:
          "Years were removed from my limbs: I was shaved, and my locks of hair were combed; the foulness was cast to the desert. … I clothed me in fine linen, and anointed myself with the best oil; I laid me on a bed. I gave up the sand to those who lie on it. … Thus am I in the favor of the king until the day of death shall come.",
        pull: [0, -0.3, 0, -0.3],
      },
    ],
  },
  harper: {
    n: "The Song of the Harper",
    it: "the harper’s song",
    passages: [
      {
        key: "walls",
        title: "What is left of them",
        words:
          "One body passeth and others are set up since the time of the ancestors. The gods who were aforetime rest in their sepulchres, so also the nobles glorified, buried in their sepulchres. Palaces are built and their places are not; behold what hath been done with them! … Their walls are ruined, their places are not, as though they had not been.",
        pull: [0, 0, 0.3],
      },
      {
        key: "nobody",
        title: "Nobody comes back to tell us",
        words:
          "None cometh thence to tell their lot, to tell their estate, to strengthen our hearts, until ye approach the place to which they have gone.",
        pull: [0.2, 0, 0.5],
      },
      {
        key: "good-day",
        title: "So make a good day",
        words:
          "With radiant face, make a good day,\nAnd rest not on it.\nBehold, it is not given to a man to carry his goods with him!\nBehold, there is none who hath gone,\nAnd cometh back hither again!",
        pull: [0, -0.2, 0.3, -0.4],
      },
    ],
  },
  doomed: {
    n: "The Doomed Prince",
    it: "the tale of the doomed prince",
    passages: [
      {
        key: "three",
        title: "What was said when he was born",
        words:
          "There was once a king to whom no male child was born; he prayed for himself unto the gods whom he worshiped for a son. … Came the Hathors to decree for him a destiny; they said, “He dies by the crocodile, or by the serpent, or by the dog.” … Then his Majesty’s heart was exceeding sad. His Majesty caused a house to be built upon the desert, … out of which the child should not go.",
        pull: [0.2, 0, -0.3],
      },
      {
        key: "greyhound",
        title: "He sees a dog from the roof",
        words:
          "Now when the child was grown he went up upon its roof and saw a greyhound; it was following a man walking on the road. … The child said to him, “Let there be brought to me one like it.” … His Majesty said, “Let there be brought to him a little trotter, lest his heart be sad.” Then they brought to him the greyhound.",
        pull: [0, -0.5],
      },
      {
        key: "leaves",
        title: "He won’t stay in the house",
        words:
          "“Wherefore should I remain here? Behold, I am destined to three dooms, and if I do according to my desire God will still do what is in his heart.” … His greyhound was with him; he traveled northward following his heart in the desert; he lived on the best of all the game of the desert.",
        pull: [-0.5],
      },
      {
        key: "window",
        title: "The girl in the window",
        words:
          "Behold, he built for her a house; its window was seventy cubits from the ground, and he caused to be brought all the sons of all the chiefs of the land of Kharu, and said to them, “He who shall reach the window of my daughter, she shall be to him for a wife.” … He climbed, he reached the window of the daughter of the prince of Naharaina. She kissed him, she embraced him.",
        pull: [-0.4, -0.2],
      },
      {
        key: "milk",
        title: "The serpent comes for him",
        words:
          "When the evening came he lay down on his bed; sleep seized upon his limbs; his wife filled a bowl of milk and placed it by his side. There came out a serpent from his hole, to bite the youth; behold, his wife was sitting by him; she lay not down. Thereupon the servants gave milk to the serpent; it drank and became drunk, and lay down, upside down; his wife cut it in pieces with her hatchet.",
        pull: [-0.3, 0, -0.2],
      },
      {
        key: "doom",
        title: "The crocodile, and then nothing",
        words:
          "His dog put his nose to the ground, and he ran after him. He came to the sea, and entered the sea behind his dog. The crocodile came out, he took him to the place where the mighty man was. … The crocodile, he said to the youth, “I am thy doom, following after thee. …”",
        pull: [0.3, 0, -0.2],
      },
    ],
  },
  wenamun: {
    n: "The Report of Wenamun",
    it: "the report of Wenamun",
    passages: [
      {
        key: "robbed",
        title: "He is robbed on the way to Byblos",
        words:
          "In the morning then I rose and went to the abode of the prince, and I said to him: “I have been robbed in thy harbor. Since thou art the king of this land, thou art therefore its investigator, who should search for my money. For the money belongs to Amon-Re, king of gods, the lord of the lands.”",
        pull: [0, 0, 0, 0, -0.2],
      },
      {
        key: "sea",
        title: "The prince at his window",
        words:
          "I found him sitting in his upper chamber, leaning his back against a window, while the waves of the great Syrian sea beat … behind him. I said to him: “Kindness of Amon!” He said to me: “How long is it until this day since thou camest away from the abode of Amon?” I said: “Five months and one day until now.”",
        pull: [-0.2],
      },
      {
        key: "teaching",
        title: "What came out of Egypt",
        words:
          "“For Amon equips all lands; he equips them, having first equipped the land of Egypt, whence thou comest. For artisanship came forth from it, to reach my place of abode; and teaching came forth from it, to reach my place of abode. What then are these miserable journeys which they have had thee make?”",
        pull: [0, 0, -0.3, 0, -0.2],
      },
      {
        key: "his-is-the-sea",
        title: "He answers the prince",
        words:
          "“There is no ship upon the river, which Amon does not own. For his is the sea, and his is Lebanon of which thou sayest, ‘It is mine.’ … Wish not for thyself a thing belonging to Amon-Re, king of gods. Yea, the lion loves his own.”",
        pull: [-0.4, 0, -0.4],
      },
      {
        key: "birds",
        title: "He weeps on the beach",
        words:
          "I sat down and began to weep. The letter-scribe of the prince came out to me, and said to me: “What is the matter with thee?” I said to him: “Surely thou seest these birds which twice descend upon Egypt. Behold them! They come to the pool, and how long shall I be here, forsaken?”",
        pull: [0.3, -0.4],
      },
      {
        key: "singer",
        title: "Somebody from home",
        words:
          "He brought me two jars of wine and a ram. He sent me Tentno, an Egyptian singer, who was with him, saying: “Sing for him; let not his heart feel apprehension.” He sent to me, saying: “Eat, drink, and let not thy heart feel apprehension. Thou shalt hear all that I have to say in the morning.”",
        pull: [0, -0.4, 0, -0.3],
      },
    ],
  },
  amenemope: {
    n: "The Teaching of Amenemope",
    it: "the teaching of Amenemope",
    passages: [
      {
        key: "ears",
        title: "How to listen to it",
        words:
          "Give thine ears, hear the words that are said,\nGive thy mind to interpret them;\nTo put them in thy heart is good. …\nThou wilt find my words a storehouse of life,\nAnd thy body will prosper upon earth.",
        pull: [0, 0, -0.2, 0, -0.2],
      },
      {
        key: "trees",
        title: "Two kinds of people",
        words:
          "The truly tranquil man, he setteth himself aside,\nHe is like a tree grown in a plot;\nIt is green, it doubles its yield,\nIt stands in front of its lord,\nIts fruit is sweet, its shade is pleasant,\nAnd its end is reached in the garden.",
        pull: [0, -0.5],
      },
      {
        key: "bread",
        title: "On being rich",
        words:
          "Better is poverty at the hand of God\nThan riches in the storehouse;\nBetter is bread with happy heart\nThan riches with vexation.",
        pull: [0, 0, -0.2, -0.6],
      },
      {
        key: "debt",
        title: "On somebody poor who owes you a great deal",
        words:
          "Make it into three parts;\nForgive two, let one remain;\nThou wilt find it a path of life;\nThou wilt lie down at night and sleep soundly.\nOn the morrow thou wilt find it like good news.",
        pull: [0, -0.4, 0, -0.5],
      },
      {
        key: "clay",
        title: "On laughing at people",
        words:
          "Laugh not at a blind man, nor tease a dwarf,\nNor mar the design of a lame man. …\nVerily man is clay and straw,\nGod is his fashioner;\nHe pulls down and builds up each day.",
        pull: [0, -0.6, -0.3],
      },
    ],
  },
};

export const WORK_IDS = Object.keys(WORKS);

// The Doomed Prince breaks off in the middle of a sentence. The pharaoh can have an end written, and these two are ours.
export const ENDS_OF_DOOMED = {
  wife: {
    key: "end",
    title: "The end that your scribes wrote",
    words:
      "And his wife woke, and she saw that the place beside her was empty. She took her hatchet in her hand, and she followed the feet of the dog down to the water, and she said to the crocodile, “I have cut one doom in pieces, and I am not tired.” And the crocodile let him go.",
    pull: [-0.4, -0.2],
  },
  dog: {
    key: "end",
    title: "The end that your scribes wrote",
    words:
      "And the dog swam back for him, for he had been brought up in that house from when he was small. He took the youth by the arm to pull him to the shore, and he held him hard, because the water was deep. The youth lived for nine days after it. And the dog lay down at the door of his tomb, and nobody could make him go home.",
    pull: [0.2, -0.3, -0.3],
  },
};

const PAGES = 8;
export const pagePicture = (number) => "written/page-" + (1 + (number % PAGES));
