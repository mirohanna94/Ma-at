// The Sebayt: pages about the real Egypt behind the game. Each says what is real, what is a good guess, and what was made
// up for the game, and names where the real part was checked.
//
// `opens` says when a page turns up: "always", or words to look for in what somebody says. `who` opens it when that person
// speaks. `story` ties a page to one of the scribe's in src/text/stories.js, and nobody sees that page until he has told the
// story in their own game, so no other page may give one away. `wall` is a picture from public/walls/. Add a page here and it
// appears by itself.

const wiki = (name, title = name) => ({
  t: `Wikipedia, “${title}”`,
  u: `https://en.wikipedia.org/wiki/${name}`,
});

export const BOOK = {
  title: "The Sebayt",
  sub: "What is real in this game, what is a good guess, and what we made up.",
  more: "More pages open as you meet things in the game.",
  allOpen: "You have opened every page.",
};

export const KINDS = [
  { key: "real", n: "Real" },
  { key: "guess", n: "A good guess" },
  { key: "made", n: "Made up" },
];

// Amenope sorted his list too: sky, water and earth first, then people, towns, and so on.
export const PARTS = {
  book: "This book and this game",
  land: "The river and the land",
  people: "People and their work",
  gods: "The gods and the dead",
  stories: "Stories the scribe tells",
};

export const PAGES = [
  {
    id: "sebayt",
    part: "book",
    t: "Why it’s called the Sebayt",
    opens: "always",
    wall: "scribes-old",
    real: "Around the time when this game begins, a scribe named Amenope made a list of everything there is. It starts with the sky, the water and the earth, and goes on through people and their work, the towns of Egypt, buildings, fields, drinks, and the parts of an ox. It has 610 entries. He opened it by calling it a teaching for clearing the mind, and for learning about all things that exist. The Egyptian word for a teaching is sebayt.",
    guess:
      "We haven’t found an Egyptian word that means encyclopedia. Most books called a sebayt were about how to live well, but Amenope’s list is the nearest thing to an encyclopedia that we know of from the pharaoh’s own time, so we borrowed his word. Egyptologists say it “seb-ah-eet”, but the Egyptians didn’t write their vowels, so that is only a custom. Christian Egyptians did write vowels, and by their time the word was sbo.",
    made: "Amenope didn’t explain his entries, and he didn’t mark any of them as invented. That part is ours.",
    from: [
      wiki("Onomasticon_of_Amenope", "Onomasticon of Amenope"),
      wiki("Sebayt"),
      { t: "Wiktionary, “sebayt”", u: "https://en.wiktionary.org/wiki/sb%EA%9C%A3yt" },
    ],
  },
  {
    id: "father",
    part: "book",
    t: "Your father, and you",
    opens: "always",
    wall: "hathor-worn1",
    real: "Ramesses XI was the last pharaoh of his line, and he ruled for at least 29 years. By the end, the high priests of Amun held the south, and a man named Smendes was powerful in the north. A tomb was begun for him in the Valley of the Kings, but it was never finished, and he doesn’t seem to have been buried in it.",
    guess:
      "Nobody is sure of the year he died. It was somewhere between about 1078 and 1068 BC, so the game says 1070.",
    made: "You are invented. We don’t know of any son who ruled after him, and most historians think that Smendes took the throne. Everything that happens after your father’s death is a history that never took place.",
    from: [wiki("Ramesses_XI", "Ramesses XI")],
  },
  {
    id: "court",
    part: "book",
    t: "The people at your court",
    opens: "always",
    real: "Many of the names are real ones from about this time. Smendes, Herihor, Piankh and Pinedjem were all powerful men in the years around your father’s death. The figures carved on the wall of the court are cut from real tomb paintings. The vizier is Rekhmire, who really was a vizier.",
    made: "The people themselves are invented, with everything that they say and feel. When somebody in the game has a famous name, only the name is real. The doctor on the wall was really a craftsman grinding paste.",
    from: [
      wiki("Ramesses_XI", "Ramesses XI"),
      {
        t: "The Met, a painting from Rekhmire’s tomb",
        u: "https://www.metmuseum.org/art/collection/search/544657",
      },
    ],
  },
  {
    id: "pictures",
    part: "book",
    t: "The pictures on the walls",
    opens: "always",
    wall: "masons-fresh",
    real: "The carved scenes are real Egyptian paintings, nearly all of them from tombs. About a hundred years ago, artists sat in front of the walls and copied them line by line, and the Metropolitan Museum lets everybody use the copies. These masons are from the tomb of the vizier Rekhmire.",
    made: "We made the paintings look as though they were cut into stone, and we chose how worn each one should be. When a wall in the game is broken or carved over, we did that too, and the real one wasn’t harmed.",
    from: [
      { t: "The Met, masons squaring a block", u: "https://www.metmuseum.org/art/collection/search/571901" },
    ],
  },
  {
    id: "music",
    part: "book",
    t: "The music",
    opens: "always",
    real: "Some of the tunes are hymns of the Coptic church, as they were sung in Cairo and written down by Ernest Newlandsmith for Ragheb Moftah between 1926 and 1936. The singers had learned them by ear, from the singers before them.",
    guess:
      "Some people believe that parts of this music go back to the temples of ancient Egypt. It’s possible, but nobody has been able to prove it.",
    made: "The arrangements are ours. We have no tune that we can be sure was sung in 1070 BC.",
    from: [
      wiki("Coptic_music", "Coptic music"),
      {
        t: "Library of Congress, the Ragheb Moftah Collection",
        u: "https://www.loc.gov/item/ihas.200155872",
      },
    ],
  },
  {
    id: "pharaoh",
    part: "people",
    t: "The word pharaoh",
    opens: "always",
    wall: "thutmose-old",
    real: "It comes from two Egyptian words, per aa, that mean “great house”. For a long time it meant the palace, and not the person who lived in it, which is why your own palace is called Per-aa. The first letter that we’re sure used it for the ruler was sent nearly three hundred years before this game begins.",
    made: "In the game, everybody calls you Pharaoh to your face, and every earlier ruler is a pharaoh too. The people who built the pyramids wouldn’t have used the word like that. We did it to keep one word for the rulers of Egypt, and “king” for foreign ones. We don’t know that Per-aa was ever used as a name, the way you’d name a house, and you can change it while you walk through the rooms.",
    from: [wiki("Pharaoh")],
  },
  {
    id: "flood",
    part: "land",
    t: "Measuring the flood",
    opens: /measure the river|measurer|river (came|rose|is) too|flood/i,
    wall: "fishermen-worn1",
    real: "The Nile flooded every year, and the size of the flood decided the size of the harvest. People measured it on marked stairs and basins beside the river. Elephantine, at the southern border, had two of these, and saw the water rise first. The height of the flood was used to set the taxes.",
    made: "How high the river comes in your game is chance, and so are the people who try to bribe the measurer.",
    from: [wiki("Nilometer"), wiki("Elephantine")],
  },
  {
    id: "mine",
    part: "land",
    t: "Gold in the eastern desert",
    opens: /gold mine|dig(ging)? for gold/i,
    wall: "smiths-worn1",
    real: "Egypt’s gold came partly from the eastern desert, and one of the oldest maps in the world shows the way to it. It was drawn about eighty years before this game begins, and it marks the roads, the hills in different colours, and where the gold was. The desert killed people. When Ramesses IV sent 8,368 men there for stone, the record that he carved says that 900 of them died.",
    made: "The mines, where each of them is, how long they last and how many die in them are ours. We used that record as a guide to how deadly it should feel.",
    from: [wiki("Turin_Papyrus_Map", "Turin Papyrus Map"), wiki("Ramesses_IV", "Ramesses IV")],
  },
  {
    id: "canals",
    part: "land",
    t: "Canals, and the river’s other arm",
    opens:
      /second arm of the river|bring the water in above the city|water is running the whole length|runs east, Pharaoh, as straight as/i,
    wall: "carpenters-old",
    real: "There is a real second arm. It’s called Bahr Yussef, it runs beside the Nile for a long way, and it carries water to the Fayum. It began as a natural branch, and pharaohs of the Twelfth Dynasty, about 900 years before this game, had it made wider and deeper. Digging was something to be proud of. Khety, who ruled the city of Asyut about a thousand years before this game, had written in his tomb that he dug canals to land that had been dry, and that he gave grain to his people when the river was too low. Down the dry valley behind Bubastis there was a canal too, from the Nile towards the Red Sea. It was probably begun by the pharaoh Necho, about 460 years after this game begins, and Darius of Persia dug it again or finished it.",
    guess:
      "How much of the arm was full of sand in the time of this game isn’t known. Greek and Roman writers believed that a much older pharaoh, Sesostris, had been the first to try to reach the Red Sea, but nobody has shown that he did.",
    made: "In truth it leaves the Nile between Abydos and Hermopolis, and doesn’t run behind Abydos. The canals at Edfu, Thebes, Sais and opposite Memphis are our invention, and so are the lake at the end of the one behind Bubastis, how many seasons the digging takes, how much more grain it brings, and that a builders’ guild is five times as fast as anybody else. In Egypt it was ordinary people who were called up to dig.",
    from: [
      wiki("Bahr_Yussef", "Bahr Yussef"),
      wiki("Khety_I_(nomarch)", "Khety I of Asyut"),
      wiki("Canal_of_the_Pharaohs", "Canal of the Pharaohs"),
    ],
  },
  {
    id: "pyramids",
    part: "land",
    t: "The pyramids and the Sphinx",
    opens: /pyramid|sphinx/i,
    wall: "carpenters-old",
    real: "When this game begins, the great pyramids and the Sphinx were already about fifteen hundred years old. Sand had buried the Sphinx up to its shoulders. A pharaoh named Thutmose IV dug out its front paws in about 1400 BC, and put up a stone to say so. We don’t know what its builders called it.",
    guess: "Most people think that it was made for Khafre, but it may have been for his father, Khufu.",
    made: "You can build a new pyramid. The pharaohs before you had long since changed to tombs cut into the rock.",
    from: [wiki("Great_Sphinx_of_Giza", "Great Sphinx of Giza")],
  },
  {
    id: "cities",
    part: "land",
    t: "Your nine cities",
    opens: "always",
    wall: "horus-worn2",
    real: "All nine were real, and so were their gods. Memphis was called the White Walls, and its god Ptah looked after craftsmen. Hermopolis belonged to Thoth, the god of scribes, and its Egyptian name meant Eight-Town. Khnum of Elephantine had the head of a ram, and kept the waters of the Nile in caves under the island. Sais had Neith, and a temple school where women studied medicine.",
    made: "The families who run the cities are invented, and so are their quarrels. We gave each city one trade to be known for, and Egypt had many more than nine.",
    from: [
      wiki("Memphis,_Egypt", "Memphis, Egypt"),
      wiki("Hermopolis"),
      wiki("Elephantine"),
      wiki("Sais,_Egypt", "Sais, Egypt"),
    ],
  },
  {
    id: "byblos",
    part: "land",
    t: "Byblos and its cedar",
    opens: /byblos|cedar/i,
    wall: "ships-worn2",
    real: "Egypt had little good timber, so it bought cedar from Byblos, on the coast of Lebanon. There’s an Egyptian story about a priest named Wenamun who went to fetch some in about your father’s time. He was robbed on the way, and the ruler of Byblos kept him waiting for almost a year and then made him pay.",
    guess:
      "It was once read as a true report. Most scholars now think that it’s a story, but one that shows how little a man from Egypt could frighten people abroad by then.",
    made: "Your traders and their bargains are invented. The one who waits forty days for the prince there got off lightly beside Wenamun.",
    from: [wiki("Story_of_Wenamun", "Story of Wenamun")],
  },
  {
    id: "cargo-boats",
    part: "land",
    t: "Boats, donkeys and wood",
    opens: /gone down near|daylight through her side|build a good boat from|cargo boat|felucca/i,
    wall: "ships-worn2",
    real: "Nearly everything heavy in Egypt went by river, and donkeys carried goods along the roads and down to the boats. Herodotus, who came about six hundred years after this game, watched cargo boats being built from short planks of acacia, a tree that grows in Egypt, with papyrus pushed into the joints. Divers have since found one like it at the mouth of the Nile. An official called Weni, more than a thousand years before this game, wrote that he built a cargo boat of acacia, about thirty metres long, in only seventeen days. Boats made of cedar had acacia in them too, because the long tongues that held their planks together were cut from it. Boats had names. A soldier called Ahmose, son of Ebana, had his life carved in his tomb, and he served on the Wild Bull, the Northern and Rising in Memphis. Pieces of pottery from the time of Ramesses the Second list ten boats that brought 64 blocks of sandstone to a temple, with five to seven blocks on each. Those were big. About three hundred years before the game, one pharaoh was in a hurry with his temples, and his builders used small blocks instead, all of one size, about half a metre long.",
    guess:
      "Cedar gives longer and straighter planks than acacia, so it was wanted for the finest boats. How many ordinary cargo boats had any of it in them, nobody can say.",
    made: "In the game a big cargo boat takes cedar, and only woodcutters can get timbers for one out of acacia, or cut it to mend her. In truth most were built from the wood at home. How soon a boat wears out, and how much wood mends her, are ours. The boats you lose, their captains, and how long each journey takes are ours too. A boat with a good wind was much faster than ours. The sails are partly ours. Patched ones without a weavers’ guild, and big white ones with a blue and a red edge when there is one, are there so that you can see from far away how your weavers are doing. How often a boat goes to Aswan for stone, and that she takes thirty-six small blocks each time, are our guesses as well. The headman of the river and everything about him is made up, and so are the numbers: how many feluccas there are, what five of them are built from, and that they must be mended every year. The small boats with one slanted sail are feluccas, and no pharaoh ever saw one. That sail came more than a thousand years later, and boats of this time had square sails, like the big cedar boats here.",
    from: [
      wiki("Baris_(ship)", "Baris (ship)"),
      { t: "The autobiography of Weni", u: "https://www.ganino.com/anteanus/autobiography_weni" },
      {
        t: "“From river to sea: evidence for ancient Egyptian seafaring ships”",
        u: "https://brewminate.com/from-river-to-sea-evidence-for-ancient-egyptian-seafaring-ships/",
      },
      wiki("Lateen", "Lateen, the slanted sail"),
      {
        t: "Ancient Egypt Online, “Ahmose son of Ebana”",
        u: "https://ancientegyptonline.co.uk/ahmoseebana/",
      },
      {
        t: "Steve Vinson, “Transportation”, UCLA Encyclopedia of Egyptology",
        u: "https://escholarship.org/content/qt3xq6b093/qt3xq6b093.pdf",
      },
      {
        t: "Digital Karnak, “Construction”",
        u: "https://digitalkarnak.ucsc.edu/wp-content/uploads/2020/11/Construction.pdf",
      },
    ],
  },
  {
    id: "deben",
    part: "people",
    t: "Paying without coins",
    opens: /\bdeben\b/i,
    wall: "rope-old",
    real: "Egypt had no coins at this time. A deben was a weight, of about 90 grams, and people used it to say what a thing was worth. The payment could be in anything. One slave girl was priced at a little over four deben of silver, and the buyer paid with bronze bowls, copper, linen, a blanket and a pot of honey.",
    made: "The prices in the game are ours, and so is the size of your treasury.",
    from: [wiki("Deben_(unit)", "Deben")],
  },
  {
    id: "carvers",
    part: "people",
    t: "How was a statue made, and whose face did it have?",
    opens: /\b(carvers?|sphinx|chisels?|statue of you)\b/i,
    real: "Carvers drew on every side of a block and worked inwards from each side. Soft stone such as limestone was cut with copper and bronze chisels. Hard stone was pounded with harder stones and rubbed with sand. Most pharaohs were shown young and strong, but Senusret III, more than 700 years before this game, was shown with heavy eyes and hollow cheeks. Later pharaohs often put their own names on older statues. Ramesses II did it more than anybody, and sometimes the old name can still be seen underneath. Artists also drew on flakes of stone, and one of those drawings shows a pharaoh who hasn’t shaved. Great statues had names of their own. Ordinary people in one of Ramesses II’s cities put up small stones that show them praying to his statues, and call each by its name. Two seated giants of him still sit on either side of the gate at Luxor. A painting in the tomb of Djehutihotep shows a giant on a sledge, pulled by many rows of men on ropes, while one pours something wet in front of the runners. And at Aswan the largest obelisk that anybody ever began still lies in the rock where it cracked.",
    guess:
      "Nobody knows why Senusret III looks so tired. It may show his age, or it may be a way of showing that he watched over people. The unshaven pharaoh is often explained as somebody in mourning, and not as a joke.",
    made: "A pharaoh who chooses to the hand where each statue stands is our idea, and so are the sizes and how many seasons they take. The master, the boy who draws and everybody who comes to talk about a statue are ours. We’ve found no record of a carver telling a pharaoh about a crack, and none of a stone in the road with the names of poor people who couldn’t pay for one. People who could pay did put up stones with their names, so that somebody would say them.",
    from: [
      {
        t: "Reading tool marks on Egyptian stone sculpture, Museo Egizio, Turin",
        u: "https://rivista.museoegizio.it/article/reading-tool-marks-on-egyptian-stone-sculpture/",
      },
      {
        t: "Metropolitan Museum of Art, the face of Senusret III",
        u: "https://www.metmuseum.org/art/collection/search/544184",
      },
      {
        t: "Peter Brand, Usurpation of Monuments, UCLA Encyclopedia of Egyptology",
        u: "https://journalpub.escholarship.org/nelc_uee/article/3996/galley/2572/download",
      },
      {
        t: "A pharaoh with a stubbled beard, Walters Art Museum 32.1",
        u: "https://egypt-museum.com/king-with-a-stubbled-beard",
      },
      {
        t: "The giants in front of the temple at Luxor, University of Memphis",
        u: "https://www.memphis.edu/egypt/resources/colortour/luxor4.php",
      },
      {
        t: "The stones of people who prayed to the statues of Ramesses II",
        u: "https://escholarship.org/content/qt1jc6q155/qt1jc6q155.pdf",
      },
    ],
  },
  {
    id: "coppersmiths",
    part: "people",
    t: "What did coppersmiths make, and did their hands really look like that?",
    opens: /\b(coppersmiths?|mirrors?|razors?|claws of (a|the) crocodile)\b/i,
    real: "The words that the smith’s son copies out are real. They come from a text that we call the Satire of the Trades, in which a father takes his son to school and makes fun of every trade but the scribe’s. The coppersmith has fingers like the claws of a crocodile, and he stinks more than fish eggs. Mirrors were made of copper mixed with a little tin or arsenic, and some had the goddess Hathor on the handle. Stolen copper is real too. In the years just before this game, people robbed tombs and temples at Thebes, and much of the copper went to ordinary people who sold things. Some of the thieves had cut tombs for a living, and a few were coppersmiths.",
    guess:
      "Nobody knows whether the Satire of the Trades was meant to be funny, or how a real coppersmith felt about it. Most copper was melted and used again, so much less of it is left than there once was.",
    made: "The master, Tameri, Pasen and everybody else who comes to talk about copper are ours. We’ve found no record of a pharaoh who took people’s bowls to make spears, or of a mirror beside a well. A foreman called Paneb was accused of stealing work tools, but the scribe who weighs the chisels every evening is our idea.",
    from: [
      {
        t: "The Satire of the Trades, World History Encyclopedia",
        u: "https://www.worldhistory.org/article/1074/the-satire-of-the-trades",
      },
      { t: "Mirror of Hatnefer, found in her coffin", u: "https://egypt-museum.com/mirror-of-hatnefer/" },
      {
        t: "Nigel Strudwick’s talk on Egyptian tomb robbery, written up by Tales from the Two Lands",
        u: "https://writeups.talesfromthetwolands.org/2016/04/22/the-mechanisms-and-practice-of-egyptian-tomb-robbery-a-view-from-ancient-thebes-nigel-strudwick-eeg-meeting-talk/",
      },
      wiki("Paneb", "Paneb"),
    ],
  },
  {
    id: "wine",
    part: "people",
    t: "What was written on a jar of wine?",
    opens: /\b(vintner|wine jars|label|grape treaders?)\b/i,
    real: "Scribes wrote on the shoulder of a wine jar in ink: the year of the pharaoh’s reign, which estate the wine came from, and often the name of the chief vintner. Jars in the tomb of Tutankhamun say things like “Year 5. Sweet wine of the Estate of Aten of the Western River. Chief vintner Nakht.” Others say “good wine”. Most of it came from the Delta. Men trod the grapes in a vat and held on to a beam or ropes above them, as tomb paintings show, and the stoppers had a small hole so that the wine could breathe while it worked. Wine was for the palace, the temples and the rich. Most people drank beer.",
    guess:
      "Nobody can say how good the wine was, how long it kept, or how often a label told more than the truth.",
    made: "The vintner, the treaders, the keeper of the cellar and everything they say are ours, and so are the prices and the four years after which thin wine turns. Air really does go bad in a closed room full of working wine, and it still kills people, but we’ve found no Egyptian who wrote about it. We’ve found no jar with the names of the treaders on it either.",
    from: [
      {
        t: "The wine jars of Tutankhamun, Journal of Archaeological Science, 2006",
        u: "https://egittolizzando.altervista.org/wp-content/uploads/2023/09/First-evidence-of-white-wine-in-ancient-Egypt-from-Tutankhamuns-tomb.pdf",
      },
      {
        t: "World Museum, Liverpool, a label that says “good wine”",
        u: "https://www.liverpoolmuseums.org.uk/artifact/wine-jar-label",
      },
      {
        t: "Metropolitan Museum of Art, a label from the palace of Amenhotep III",
        u: "https://www.metmuseum.org/art/collection/search/563034",
      },
      {
        t: "UCL, Digital Egypt, where wine was made",
        u: "https://www.ucl.ac.uk/museums-static/digitalegypt/foodproduction/winemap.html",
      },
      { t: "Winemaking in the tomb of Nakht", u: "https://egypt-museum.com/wine/" },
    ],
  },
  {
    id: "acacia",
    part: "people",
    t: "Was it all desert?",
    opens: /\b(acacias?|woodcutters?)\b/i,
    real: "Egypt had trees, but no forests. Acacia, tamarisk and sycamore fig grew on the raised banks beside the river, and acacia and tamarisk grew where the dry valleys come out of the desert. We know it from old roots, and from the charcoal in people’s fires. The wood was short and very hard, and it was used for boats, coffins, furniture, tools and fires. An official called Weni had a cargo boat of acacia built in seventeen days. The vizier was the one who sent people out to cut trees. At Timna, in what is now southern Israel, copper furnaces burned up the acacia and broom around them in about the time of this game, and that may be why the work there stopped. Acacias still stand on river banks that flood every year, and in the dry valleys of the eastern desert, where it hardly ever rains and a storm fills the whole valley. When somebody counted those desert trees in 2003, people making charcoal had killed more of them than anything else had.",
    guess:
      "Most of what we know about where the trees grew comes from about two thousand years before this game, when more rain fell. How much was still standing is a guess, and so is where. New trees in the desert valleys seem to depend on the rare rains, but the people who counted them found hardly any young ones, so nobody can say how often it happens.",
    made: "The four woods in the game are in places that we chose. We’ve found no sign that anybody planted acacia for its timber, so the groves are ours, and so are the six years that they take, the shepherd, the boy with the goats, the woman who gathers honey, and the amounts. How many trees a big flood brings up, and when a new valley turns green, are ours too. Real trees were cut wherever they stood, by people from the villages around.",
    from: [
      {
        t: "Karl Butzer, on people and landscape in early Egypt, 1959",
        u: "https://sites.utexas.edu/butzer/files/2017/07/Butzer-1959-HumanEcologyEgypt.pdf",
      },
      {
        t: "Charcoal from Adaïma and Elkab, Journal of Archaeological Science",
        u: "https://www.sciencedirect.com/science/article/abs/pii/S0305440304001530",
      },
      {
        t: "UCL, Digital Egypt, “Duties of the Vizier”",
        u: "https://www.ucl.ac.uk/museums-static/digitalegypt/administration/dutiesviziertrans.html",
      },
      { t: "The life of Weni, translated", u: "https://www.ganino.com/anteanus/autobiography_weni" },
      {
        t: "The fuel of the copper furnaces at Timna, Scientific Reports",
        u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9492654/",
      },
      {
        t: "Desert trees in Egypt’s eastern desert, 1965 to 2003",
        u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC1784067/",
      },
      {
        t: "Where Nile acacia grows, from the FAO",
        u: "https://www.fao.org/4/q2934e/Q2934E04.htm",
      },
    ],
  },
  {
    id: "high-walls",
    part: "people",
    t: "Walls with a name on every brick",
    opens: /high wall|press a stamp into each one/i,
    real: "In the very years of this game, somebody was walling cities. El-Hiba, on the Nile between Memphis and Thebes, was a town on the border between the kings of the north and the high priests of the south, and it had a huge wall of mud brick round it. The bricks were stamped with the names of two of those high priests, Pinedjem and Menkheperre. More of Menkheperre’s bricks were found at Gebelein, near Thebes, in a fortress round a temple of Hathor, and one that names him together with Isetemkheb is in the Brooklyn Museum.",
    made: "The rest is ours: that a guild builds the walls, how long it takes, what it costs, and that a city behind one can hold out after a lost battle. As far as we know, nobody ever let the builders press their own names into the bricks.",
    from: [
      wiki("El_Hiba", "El Hiba"),
      {
        t: "The Metropolitan Museum, a brick stamped for Menkheperre",
        u: "https://www.metmuseum.org/art/collection/search/553672",
      },
      {
        t: "Brooklyn Museum, a brick with the names of Menkheperre and Isetemkheb",
        u: "https://www.brooklynmuseum.org/objects/118427",
      },
    ],
  },
  {
    id: "guilds",
    part: "people",
    t: "People who taught a trade to their children",
    opens: /\bguilds?\b/i,
    real: "The village where the royal tomb builders lived, opposite Thebes, is the best example that we have of a place with a trade. About 120 workmen lived there at its largest, with their families, and the palace kept them supplied with water, food, wood and pots, because nothing grew there. Foremen were often the sons of foremen. There were fewer places than sons, though, and people kept lists of the presents that they’d given to whoever did the choosing.",
    guess:
      "We don’t know much about how most trades were taught. It must often have been at home, by a parent, which is something that nobody writes down.",
    made: "Egypt had no guilds like those of Europe two thousand years later. That word is ours, and so are the schools, the two years of learning, the way that a school can become a guild, the rule about how many trades a city has room for, and what each one costs. We also chose which city has which. The merchants’ guild is made up too. The traders that we know of mostly worked for temples and rich households, and nobody wrote down a tax on what a guild had left over, or a merchant who hid some of it. The masters and everything they say are made up.",
    from: [
      {
        t: "Encyclopedia.com, “Skilled Workers at Deir el Medina”",
        u: "https://encyclopedia.com/history/news-wires-white-papers-and-books/skilled-workers-deir-el-medina",
      },
      wiki("Deir_el-Medina", "Deir el-Medina"),
    ],
  },
  {
    id: "thebes",
    part: "people",
    t: "Thebes, street by street",
    opens:
      /they’re still holding the chair for you|the priests want to pull down a whole street|most of Thebes lives like this/i,
    wall: "masons-fresh",
    real: "The temple of Amun at Karnak had a gate between great towers, a hall of 134 stone columns, a road lined with rams, and a harbour in front for the boat of the god. Egyptian towns were built of mud brick and packed closely together, with flat roofs that people used. Grit from the grindstones got into the bread, and it wore people’s teeth down. Cedar for the largest boats came by sea from Byblos.",
    guess:
      "Nobody knows exactly where the houses stood, or how many people lived there. We drew about ten thousand houses. The walls of the temple show gods who really belong on temple walls, but the scenes come from several temples and tombs, and not all of them from Thebes.",
    made: "The two quarters for guilds, the granary beside the road, the street that the priests want, the baker, the donkey and the girl who draws geese. So is everything that anybody there says to you.",
    from: [
      wiki("Karnak"),
      wiki("Great_Hypostyle_Hall", "Great Hypostyle Hall"),
      wiki("Ancient_Egyptian_cuisine", "Ancient Egyptian cuisine"),
      wiki("Byblos"),
    ],
  },
  {
    id: "linen",
    part: "people",
    t: "Linen and the people who wove it",
    opens: /\b(linen|flax|weavers?)\b/i,
    wall: "weavers-old",
    real: "Linen is made from flax. It was pulled out of the ground, not cut, and then soaked, beaten and combed before anybody could spin it. Around the time of this game most weavers were women, and many of them were poor or came from other countries. People wove on looms pegged to the ground, and on standing ones too. Cloth was worth a lot, so it was worn, mended, made into something else, and in the end torn up to wrap the dead. Workers were sometimes paid in it, and in a story from about this time, ten garments of royal linen and ten of fine linen went to Byblos as part of the price of cedar.",
    guess:
      "Some mummies are wrapped in cloth that had clearly been used for something else first. We can’t always tell whether a family was poor, or whether they wanted him to have cloth that he knew.",
    made: "As far as we know, no pharaoh gave linen to everybody who couldn’t afford it. The ferryman, his widow and the people she suspects are ours, and so are the captain, the village that wants barley, and the amounts that a crew can weave. Sais really had a goddess, Neith, who was linked with weaving, but making it the best city for linen was our choice.",
    from: [
      { t: "The Met, “Immaterial: Linen”", u: "https://www.metmuseum.org/perspectives/immaterial-linen" },
      {
        t: "UCL, Digital Egypt, tools for making textiles",
        u: "https://www.ucl.ac.uk/museums-static/digitalegypt//textil/tools.html",
      },
      {
        t: "Encyclopedia.com, “Cloth Production”",
        u: "https://encyclopedia.com/humanities/culture-magazines/cloth-production",
      },
      {
        t: "University of California, a study of weavers in the New Kingdom",
        u: "https://escholarship.org/content/qt4qb0h2qp/qt4qb0h2qp.pdf",
      },
      { t: "World History Encyclopedia, “Neith”", u: "https://www.worldhistory.org/Neith/" },
      { t: "Livius, “Wen-Amun”", u: "https://www.livius.org/articles/person/wen-amun/" },
    ],
  },
  {
    id: "papyrus",
    part: "people",
    t: "Papyrus and the people who count",
    opens: /\bpapyrus\b/i,
    wall: "scribes-old",
    real: "Papyrus was made from reeds that were cut while they were green. The inside of the stalk was sliced into strips, one layer was laid across another, and the sheet was pressed and dried. Sheets were pasted into rolls, often of twenty. It was dear, so pupils and scribes used broken pots and flakes of stone for small things. Around the time of this game, a story tells of five hundred rolls sent to the prince of Byblos as part of the price of cedar. And a papyrus in Turin accuses the captain of a grain boat of stealing about 5,000 sacks over nearly ten years.",
    guess:
      "Nobody knows exactly how the Egyptians pressed and dried their sheets. A Roman, Pliny, wrote that it was done in the sun, but he lived more than a thousand years after this game begins.",
    made: "Hermopolis as the best place for it is ours. It was the city of Thoth, the god of scribes, but the reeds grew in many places. The painted edges are borrowed from the finest books of the dead, where such borders are real, and your scribes’ daily lists would have been plain. The yard by the houses, where a guild makes what others have cut on the bank, is our guess. So are the amounts that your scribes use, the number of rolls that a crew can make, and the thefts at your own stores.",
    from: [
      {
        t: "The Met, “Papyrus Making in Egypt”",
        u: "https://www.metmuseum.org/en/essays/papyrus-making-in-egypt",
      },
      {
        t: "World History Encyclopedia, “Egyptian Papyrus”",
        u: "https://www.worldhistory.org/Egyptian_Papyrus/",
      },
      { t: "Livius, “Wen-Amun”", u: "https://www.livius.org/articles/person/wen-amun/" },
      {
        t: "Museo Egizio, the Indictment Papyrus",
        u: "https://collezionepapiri.museoegizio.it/en-GB/document/430",
      },
    ],
  },
  {
    id: "medjay",
    part: "people",
    t: "The Medjay",
    opens: /medjay/i,
    real: "The Medjay were first a people of the desert east of Nubia. The pharaohs used them as scouts and soldiers, and in time the word stopped meaning a people and became the name of a job. They guarded the borders, the palaces and the royal tombs, and many of them were born in Egypt.",
    guess:
      "The word drops out of the records just as this game begins, and nobody knows why. They may only have been given another name. In the game they’re still here.",
    made: "Their chief, his visits to your court, the orders that you give him and the school for scouts are invented.",
    from: [wiki("Medjay")],
  },
  {
    id: "libyans",
    part: "people",
    t: "The Libyans",
    opens: /libyan|meshwesh/i,
    real: "The Meshwesh were a Libyan people. Ramesses III fought them, and then settled the ones he had captured in Egypt, to serve as soldiers. Their families stayed. A little over a hundred years after this game begins, a man of the Meshwesh named Shoshenq became pharaoh himself, and began a line of Libyan pharaohs.",
    made: "Your commander and his men are invented. Whether a Libyan ever takes the throne in your Egypt is up to you.",
    from: [wiki("Meshwesh"), wiki("Bubastis")],
  },
  {
    id: "enemies",
    part: "people",
    t: "Armies at the border",
    opens: /aren’t herding and they aren’t trading|last watchtower on|with everybody whom I could bring/i,
    real: "Egypt really was attacked from the west, and Ramesses III fought the Meshwesh there about a hundred years before this game. Some of the Libyan chiefs in the game have the names of real ones. Armies who took a city did rob its temples. About four hundred years after the game begins, the Assyrians took Thebes, and their king boasts of carrying off its silver and gold, and two tall obelisks covered in shining metal that he tore from the gate of a temple.",
    guess:
      "It’s hard to say how much they broke. When the Persians came, a letter from Elephantine says that all the temples of Egypt were knocked down, but other writings from that time don’t mention it, and the people who dug at Thebes haven’t found clear signs that the Assyrians wrecked it. Winners liked to boast, and the people who lost had reasons to make it sound worse.",
    made: "Every invasion in the game is invented, with its reasons and its battles. So is the great painted Osiris outside Abydos, and we don’t know of anybody who pulled down one like him.",
    from: [
      wiki("Meshwesh"),
      {
        t: "The annals of Ashurbanipal, in translation",
        u: "https://oracc.museum.upenn.edu/rinap/rinap5/Q003708",
      },
      wiki("Sack_of_Thebes", "Sack of Thebes"),
      {
        t: "The letter from Elephantine, in translation",
        u: "https://courses.lsa.umich.edu/israel-palestine/wp-content/uploads/sites/142/2013/12/040.-ANET-491-492.pdf",
      },
      wiki("Cambyses_II", "Cambyses II"),
    ],
  },
  {
    id: "upkeep",
    part: "people",
    t: "Buildings that fall down",
    opens: /crumbling|fallen into ruin|picking up osiris/i,
    real: "Temples did fall apart when nobody looked after them. About two hundred and fifty years before this game, Tutankhamun had a stone put up at Karnak that says he found the temples of the gods in ruins, and that he mended what was broken. The story that the woman from Abydos tells is real too. Osiris was cut into pieces by his brother, and Isis went and found them.",
    guess:
      "A new pharaoh liked to say that everything was in ruins before he came, so it may not have been as bad as the stone makes out.",
    made: "How long each building lasts is ours, and so is what it costs to mend. Real stone lasts a good deal longer than ours does.",
    from: [
      {
        t: "Digital Karnak, “Restoration Stela of Tutankhamen”",
        u: "https://digitalkarnak.ucsc.edu/restoration-stela-of-tutankhamen",
      },
      wiki("Osiris_myth", "Osiris myth"),
    ],
  },
  {
    id: "lostTemples",
    part: "people",
    t: "New temples out of old ones",
    opens: /greater temple|i kept the keys|i keep the keys|stone for a temple|adze in it/i,
    real: "When a pharaoh built bigger, the old stones often went inside the new walls. Hundreds of blocks from older buildings were found inside one of the great gates at Karnak, and there were enough of them to put a whole chapel back together, about three and a half thousand years after it was taken apart. Builders buried things under a new temple too, such as an adze with a pharaoh’s name on it and a blade that is too thin to cut anything.",
    guess:
      "Nobody wrote down why the old blocks were kept inside. They may have been thought too holy to throw away, or they may have been good stone that was already there.",
    made: "The keeper and his sister are ours, and so is the small stone for a temple that was lost. We don’t know of anybody who put one up. Pharaohs preferred to say that they had made it all new.",
    from: [
      {
        t: "University of Memphis, “The Third Pylon”",
        u: "https://www.memphis.edu/hypostyle/tour_hall/third_pylon.php",
      },
      wiki("White_Chapel", "White Chapel"),
      {
        t: "Metropolitan Museum of Art, “Carpenter’s adze”",
        u: "https://www.metmuseum.org/art/collection/search/547562",
      },
    ],
  },
  {
    id: "life",
    part: "people",
    t: "The House of Life",
    opens: /house of life/i,
    wall: "scribes-old",
    real: "It was a real place, and more than one temple had one. Scribes copied old books there and put new ones together, and some of the books were about medicine. Amenope, whose list this book is named after, called himself a scribe of the sacred books in the House of Life.",
    made: "The discoveries that yours makes are ours. We don’t know that anybody was ever told to go in there and invent something.",
    from: [
      {
        t: "University College London, “The House of Life”",
        u: "https://www.ucl.ac.uk/museums-static/digitalegypt//museum/museum2.html",
      },
      wiki("Onomasticon_of_Amenope", "Onomasticon of Amenope"),
    ],
  },
  {
    id: "school",
    part: "people",
    t: "Learning to write",
    opens: /ears are on his back|copy out what i read|broken pots/i,
    wall: "scribes-old",
    real: "Pupils learned by copying old books over and over, on flakes of stone and bits of broken pot, because papyrus was too dear to waste on them. The line about a boy’s ears being on his back is real, and it comes from a book that was used in schools. It means that he listens when he’s beaten.",
    made: "The teacher who thinks that boys listen better when they’re curious is ours.",
    from: [
      {
        t: "University of Wales, “Education, Pharaonic Egypt”",
        u: "https://repository.uwtsd.ac.uk/566/1/Education%2C%20Pharaonic%20Egypt.pdf",
      },
    ],
  },
  {
    id: "doctor",
    part: "people",
    t: "The doctor’s books",
    opens: /the oldest page we have|bat’s blood|what the books say/i,
    who: "doctor",
    real: "Egyptian doctors did have books. One of them goes through 48 wounds in order, and tells the doctor to say which ones he’ll treat, which ones he’ll struggle with, and which ones can’t be treated. It really does put raw meat on a fresh wound, and honey after that. Another page treats eyelashes that grow inwards, with bull’s fat, bat’s blood and lizard dung.",
    guess:
      "A Greek writer, Diodorus, says that a doctor who followed the old books was never blamed, but that one who left them and lost the patient could be put to death. He was writing about a thousand years after this game, so we can’t be sure that it was true in your time.",
    made: "Your doctor is invented, and so are most of the cures. Please don’t try any of them.",
    from: [
      wiki("Edwin_Smith_Papyrus", "Edwin Smith Papyrus"),
      {
        t: "ScienceNordic, on the Copenhagen papyrus",
        u: "https://sciencenordic.com/bull-fat-bats-blood-and-lizard-poop-were-drugs-choice-ancient-egypt",
      },
      {
        t: "Diodorus, book 1, chapter 82",
        u: "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Diodorus_Siculus/1D*.html",
      },
    ],
  },
  {
    id: "grain-test",
    part: "people",
    t: "The grain test",
    opens: /barley and (the )?(emmer|wheat)|(emmer|wheat) and (the )?barley/i,
    who: "doctor",
    real: "A woman who wanted to know whether she was pregnant wet a bag of barley and a bag of wheat with her urine every day. If they sprouted, she was. In 1963 some researchers tried it. The grain sprouted for about 70 in every 100 of the pregnant women, and not at all for men or for women who weren’t pregnant.",
    guess:
      "The book also says that one grain means a boy and the other a girl. Scholars still disagree about which was which, and when it was tried, that part didn’t work.",
    from: [
      {
        t: "Smithsonian Magazine, 2018",
        u: "https://www.smithsonianmag.com/smart-news/egyptian-papyrus-reveals-old-wives-tale-very-very-old-indeed-180970066/",
      },
    ],
  },
  {
    id: "taster",
    part: "people",
    t: "The royal taster",
    opens: /seen somebody else eat first|taste your food|tried the fish|drank from it a little while ago/i,
    wall: "vineyard-fresh",
    real: "Food tasters were real in other places. The Roman emperor Claudius had one, named Halotus, and is said to have been poisoned all the same.",
    made: "We couldn’t find an Egyptian record of anybody whose job was to eat the pharaoh’s food first. The tasters that we know of for certain are Roman, about a thousand years later. We put one in because it makes a good and terrible choice.",
    from: [wiki("Food_taster", "Food taster")],
  },
  {
    id: "love-song",
    part: "people",
    t: "The crocodile in the love song",
    opens: /as if it were a mouse/i,
    wall: "fishermen-worn1",
    real: "The song is real. It was written on a piece of broken pottery that’s now in Cairo, and in it a boy wades into the river to reach the girl he loves, and finds that the crocodile is like a mouse to him.",
    made: "The opinion that he was showing off belongs to your wife.",
    from: [
      {
        t: "The Met, “Love Poetry”",
        u: "https://www.metmuseum.org/-/media/files/about-the-met/curatorial-departments/egyptian/facsimiles/2015-16_lovepoetry_web.pdf?sc_lang=en",
      },
    ],
  },
  {
    id: "scrolls",
    part: "gods",
    t: "The scroll with a gap for your name",
    opens: "always",
    wall: "abydos-fresh",
    real: "We call it the Book of the Dead, and the Egyptians called it the spells of coming forth by day. It was a scroll that you were buried with, and no two were quite alike. Workshops wrote many of them in advance and left gaps, so that the buyer’s name could be put in later. The most famous one, made for a man named Ani, was partly put together like that. Whoever filled in his name was in a hurry. In one place it’s written twice, in another it’s crooked, and two of the gaps were never filled in at all.",
    guess: "One scroll cost a deben of silver, which may have been half of what a labourer earned in a year.",
    from: [
      wiki("Book_of_the_Dead", "Book of the Dead"),
      {
        t: "E. A. Wallis Budge, “The Papyrus of Ani”, 1895",
        u: "https://sacred-texts.com/egy/ebod/ebod12.htm",
      },
      { t: "Yale Peabody Museum, “Echoes of Egypt”", u: "https://echoesofegypt.peabody.yale.edu/node/245" },
    ],
  },
  {
    id: "house-of-life",
    part: "gods",
    t: "The scroll that you can read at Abydos",
    opens: /house of life|house of books|sacred scrolls/i,
    who: "keeper",
    wall: "scribes-old",
    real: "The scroll is a real one. It was made for a woman named Nauny, who sang for Amun at Thebes, and it’s more than five metres long. The words are real too, in an English translation from 1901. The House of Life was where a temple’s books were written and copied, and there was one at Abydos. Ramesses IV had it carved on a stone there that he had gone through the writings of Thoth and left none of them out.",
    guess:
      "The English comes from other scrolls with the same spells, and we matched it to Nauny’s pictures by what they show. Nobody has checked it sign by sign. About half of the scroll was photographed only in grey, so we gave those stretches the colour of papyrus, and any green or red paint in them doesn’t show.",
    made: "Nauny’s scroll was buried with her at Thebes, and as far as we know it was never at Abydos. We made up the keeper, and what happens if you move the scrolls. In a scroll of your own, the pictures are Nauny’s, and only the name is yours.",
    from: [
      { t: "The Met, Nauny’s Book of the Dead", u: "https://www.metmuseum.org/art/collection/search/548344" },
      {
        t: "Digital Egypt, sources for the House of Life",
        u: "https://www.ucl.ac.uk/museums-static/digitalegypt//museum/houseoflifesources.html",
      },
      {
        t: "E. A. Wallis Budge, “The Book of the Dead”, 1901",
        u: "https://archive.org/details/bookofdeadenglis0001unse",
      },
    ],
  },
  {
    id: "sacred-crocodile",
    part: "gods",
    t: "The crocodile in the god’s lake",
    opens: /the god’s lake/i,
    real: "Sobek was the crocodile god of Shedet, and he was already very old when this game begins. About six hundred years after that, a Greek named Herodotus wrote that people in this part of Egypt kept a tame crocodile. They put glass and gold in its ears and bracelets on its front feet, and when it died they embalmed it. Another Greek, named Strabo, came about four hundred years after him, and he watched the priests open the crocodile’s mouth and put in cake, meat and honeyed wine.",
    guess:
      "We haven’t found any proof that a live crocodile wore gold at Shedet as early as your time. The god was there, so we guessed that the crocodile might have been too.",
    made: "The priest, the woman who feeds him, and whatever happened to the bracelet.",
    from: [
      { t: "Herodotus, “Histories”, book 2, chapter 69", u: "https://lexundria.com/hdt/2.69/mcly" },
      {
        t: "Strabo on the animal gods of Egypt",
        u: "https://www.philipharland.com/Blog/2024/09/egyptians-strabo-on-animal-gods-and-accompanying-rites-early-first-century-ce/",
      },
      {
        t: "American Research Center in Egypt, “The Rise of Sobek”",
        u: "https://arce.org/resource/rise-sobek-middle-kingdom/",
      },
    ],
  },
  {
    id: "drinking-judges",
    part: "people",
    t: "The judges who went drinking",
    opens: /drinking her beer/i,
    real: "It’s written in a court record that’s now in Turin. When people were tried for plotting against Ramesses III, about eighty years before this game begins, some of the judges went drinking with women who were accused. Those judges were tried as well. They lost their noses and ears, and one of them took his own life. Another man, who’d quarrelled with the rest, was let off.",
    made: "The grain store, the woman who keeps it, and the old judge with bad knees.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 4, sections 451 to 453",
        u: "https://archive.org/details/in.ernet.dli.2015.231361",
      },
    ],
  },
  {
    id: "pledged-father",
    part: "gods",
    t: "Borrowing against your father",
    opens: /the feast of the dead in nine days/i,
    real: "A Greek named Herodotus wrote that there was once a time in Egypt when silver was short, and a man could borrow by pledging his own father’s mummy. The lender got the whole tomb with it. If the man didn’t pay, neither he nor anybody in his family could be buried.",
    guess:
      "Herodotus came about six hundred years after this game begins, and he was told it about a pharaoh who lived long before the game. No Egyptian paper about such a loan has been found that we know of, so it may only be a story.",
    made: "The weaver, her brother, the lender, and what became of the silver.",
    from: [{ t: "Herodotus, “Histories”, book 2, chapter 136", u: "https://lexundria.com/hdt/2.136/mcly" }],
  },
  {
    id: "old-stone",
    part: "gods",
    t: "The stone that was older than it was",
    opens: /Djoser himself gave/i,
    real: "There’s a long inscription on a rock near Elephantine that says Djoser gave the god Khnum all the land around, after seven years of hunger. Djoser lived about 1,600 years before this game begins. But the writing was cut about 200 BC, nearly 2,500 years after he died.",
    guess:
      "Most scholars think that the priests of Khnum had it made to support their claim. Some of what it says may still have come from something older.",
    made: "The forty fields, the mason and the beans. In the game it can happen at any city, and long before the real stone was cut.",
    from: [
      { t: "The Famine Stela in English", u: "https://www.attalus.org/egypt/famine_stele.html" },
      wiki("Famine_Stela", "Famine Stela"),
    ],
  },
  {
    id: "green-fish",
    part: "land",
    t: "The green fish in the river",
    opens: /little green fish/i,
    real: "It’s from a story that was copied out about 1600 BC. The pharaoh Snefru is bored, so twenty young women row him about on a lake. The one who sets the beat drops a green stone fish from her hair and stops rowing. He offers her another, and she says that she’d like her own. So a magician folds the water back, and there it is, lying on a piece of broken pot. Fish like that were real, and children wore them in their hair.",
    guess: "They’re often said to have been a charm against drowning.",
    made: "Who gave it to her. We left the magician out.",
    from: [
      {
        t: "Adolf Erman, “The Literature of the Ancient Egyptians”, 1927, pages 38 to 40",
        u: "https://archive.org/details/in.ernet.dli.2015.532519",
      },
      wiki("Westcar_Papyrus", "Westcar Papyrus"),
    ],
  },
  {
    id: "three-witnesses",
    part: "people",
    t: "Three people who’ll swear",
    opens: /the old rule is that he must bring three/i,
    real: "A papyrus from Elephantine, written about 2300 BC, has a case like this one. A man said that a dead official had left him his property to look after, and the son said that his father had never written it. The court wanted three good witnesses who’d swear to the paper. If he couldn’t bring them, the property would go to the son.",
    guess: "We don’t know who won, because the papyrus only says what the court would do.",
    made: "The people, the reasons they had, and the third witness who wouldn’t speak.",
    from: [
      {
        t: "Nigel Strudwick, “Texts from the Pyramid Age”, no. 103",
        u: "https://www.sbl-site.org/wp-content/uploads/2024/11/StrudwickPyramid.pdf",
      },
    ],
  },
  {
    id: "changed-registers",
    part: "land",
    t: "The name that went missing from the book",
    opens: /put my son’s name in the land book/i,
    real: "A scribe named Mose, who lived under Ramesses II, had his law case carved in his tomb. His family had fought over the same land for generations. When the official registers were brought out, they’d been changed, and his family’s name was missing. He called neighbours to swear that his family had farmed the land and paid its tax.",
    guess: "The end is damaged, but he had it carved in his tomb, so he probably won.",
    made: "The other man’s story, the bread oven full of receipts, and the reading of the book in every village.",
    from: [{ t: "Wikipedia, “Mose (scribe)”", u: "https://en.wikipedia.org/wiki/Mose_(scribe)" }],
  },
  {
    id: "bowls-and-cloth",
    part: "people",
    t: "The trial over some bronze bowls",
    opens: /two bronze bowls and a good shawl/i,
    real: "It’s in a papyrus that’s now in Cairo, from about 1280 BC. Iry-nefret had bought a girl from a merchant, and paid in cloth and bronze. A man said that some of it belonged to another woman, named Bakmut. She swore that it didn’t, and said that she’d take a hundred blows if she was lying. Then six witnesses were called, three men and three women. The end of the papyrus is lost.",
    made: "How it ended, and everything that the girl says. Nobody wrote down what she said.",
    from: [
      {
        t: "University of Chicago, “Women in the ancient Near East”",
        u: "https://fathom.lib.uchicago.edu/1/777777190170/",
      },
    ],
  },
  {
    id: "neferabu",
    part: "gods",
    t: "He made me see darkness by day",
    opens: /swore by Ptah that our mother’s house/i,
    real: "Neferabu, who worked on the royal tombs about 1250 BC, set up a stone that’s now in London. It says that he’d sworn falsely by Ptah, and that the god had made him see darkness by day. He warns everybody, great and small, to beware of Ptah.",
    guess:
      "He may really have gone blind, or it may have been a way of saying that he felt cut off from the god.",
    made: "The brother, the house and the granddaughter.",
    from: [
      {
        t: "British Museum, stela of Neferabu",
        u: "https://www.britishmuseum.org/collection/object/Y_EA589",
      },
    ],
  },
  {
    id: "drowned-out",
    part: "people",
    t: "The man who was drowned out by singers",
    opens: /each time he steps forward and opens his mouth, the singers start/i,
    real: "It’s from a story about a pharaoh named Neferkare, and only broken pieces of it are left. A man from Memphis comes to court to complain, and the singers and musicians drown him out every time, until he goes away in tears. One of the pieces is a papyrus that’s now in the Louvre, and it was written after this game begins.",
    guess:
      "The story goes on to a secret that the pharaoh was keeping, so the man may have been silenced because he knew it.",
    made: "What he’d come to say. In our game it’s different each time.",
    from: [
      {
        t: "The Louvre, the papyrus with the story on it (Papyrus Chassinat 1)",
        u: "https://collections.louvre.fr/en/ark:/53355/cl010001173",
      },
    ],
  },
  {
    id: "loose-stone",
    part: "people",
    t: "The stone that turned",
    opens: /the seal on the door’s whole/i,
    real: "Herodotus was told this story in Egypt about 440 BC. A builder left one loose stone in the wall of a pharaoh’s treasury, and told his two sons about it as he was dying. They robbed it at night, and the seals stayed whole. When one was caught in a trap, the other took his head away so that nobody would know him. In the end the pharaoh pardoned the clever one, and gave him his daughter.",
    guess: "It’s a folk tale. Nobody has found a treasury like that.",
    made: "The unpaid wages, the widow, and the guard with a warm thread.",
    from: [{ t: "Herodotus, “Histories”, book 2, chapter 121", u: "https://lexundria.com/hdt/2.121/mcly" }],
  },
  {
    id: "two-brothers",
    part: "people",
    t: "The tale of two brothers",
    opens: /there wasn’t a lamp lit/i,
    real: "It’s from a story that was copied out about 1200 BC. A young man lives with his older brother, who has brought him up. The brother’s wife asks him to lie with her, and he refuses. She’s afraid that he’ll tell, so she puts out the lamp and tells her husband that he attacked her. The husband sharpens his spear and waits for him behind the stable door. The cows warn the young man, and he runs.",
    made: "That she may be telling the truth. In the old story she’s lying, and in our game it’s different each time.",
    from: [
      {
        t: "Adolf Erman, “The Literature of the Ancient Egyptians”, 1927",
        u: "https://archive.org/details/in.ernet.dli.2015.532519",
      },
    ],
  },
  {
    id: "broken-jars",
    part: "people",
    t: "A book written on broken jars",
    opens: /is his oldest friend, and told him everything/i,
    real: "It’s a story from about 100 BC, a thousand years after this game begins. A priest named Ankhsheshonq was told of a plot by his old friend, the pharaoh’s doctor. He argued against it, but he didn’t report it, and a servant had heard them. The friend was put to death and he went to prison. He was allowed a pen there but no papyrus, so he wrote his advice to his son on broken wine jars.",
    guess: "The pharaoh in the story isn’t one that we can name for certain.",
    made: "The letter with the red mark, the goat, and the advice about not saying “tomorrow”. That one’s ours.",
    from: [
      {
        t: "The Instruction of Ankhsheshonq in English",
        u: "https://www.attalus.org/egypt/ankhsheshonq.html",
      },
    ],
  },
  {
    id: "weighing",
    part: "gods",
    t: "The weighing of the heart",
    opens: /weigh(ed|ing)? (of )?(my|your|the|his|her) heart|forty-two gods/i,
    wall: "heart-old",
    real: "Egyptians believed that after death your heart was put on a pair of scales, against the feather of Ma’at, who stood for truth and for things being as they should be. You told forty-two gods, one after another, about the wrongs that you hadn’t done. If your heart was too heavy, a monster called Ammit ate it, and that was the end of you. The scales, the gods and the monster in the hall are cut from two real scrolls. One of them was made for a woman named Nauny, within about twenty years of when this game begins.",
    made: "Some of the things that you say to the gods in the game are old lines, and others were written to fit what you did. Nobody was judged on how many villages went hungry, as far as we know.",
    from: [wiki("Assessors_of_Maat", "Assessors of Maat")],
  },
  {
    id: "senet",
    part: "gods",
    t: "Senet",
    opens: /senet/i,
    wall: "senet-fresh",
    real: "Senet is one of the oldest board games that we know of, and it was already about fifteen hundred years old in your time. The board has thirty squares, called houses, in three rows. By then it had also come to stand for the journey of the dead, and one spell in the Book of the Dead shows somebody playing it against nobody at all. This is Queen Nefertari at her board.",
    guess:
      "Nobody wrote down the rules, or if they did, we haven’t found them. Every set of rules today is a guess, and so are ours.",
    made: "Battles were never fought on a senet board.",
    from: [
      wiki("Senet"),
      {
        t: "The Met, Queen Nefertari playing senet",
        u: "https://www.metmuseum.org/art/collection/search/548355",
      },
    ],
  },
  {
    id: "cats",
    part: "gods",
    t: "Cats, and the feast at Bubastis",
    opens: /bastet|bubastis|your cat|the cat (is|has|was)/i,
    wall: "cat-worn2",
    real: "Bastet was the goddess of Bubastis. She had been a lioness for most of Egypt’s history, and it was only around your time that people began to show her as a cat. A great many cats were made into mummies and buried in her city. The cat in this painting is killing a serpent.",
    guess:
      "The best stories come from Greek visitors, who saw Egypt six hundred years or more after this game. Herodotus says that when the family cat died, everybody in the house shaved off their eyebrows. He also says that more wine was drunk at the feast of Bastet than in all the rest of the year, by seven hundred thousand people. He did like a large number.",
    made: "Your family’s cat, and how each child takes its death.",
    from: [
      wiki("Bubastis"),
      {
        t: "Herodotus on cats, World History Encyclopedia",
        u: "https://www.worldhistory.org/article/88/herodotus-on-cats-in-egypt/",
      },
    ],
  },
  {
    id: "abydos",
    part: "gods",
    t: "The grave of Osiris",
    opens: /osiris|abydos/i,
    wall: "abydos-worn2",
    real: "The Egyptians believed that Osiris, the god of the dead, was buried at Abydos, and rich families had the journey there painted in their tombs. The grave that they showed people was real, but it belonged to somebody else. It had been made for Djer, a pharaoh who lived about two thousand years before your time.",
    made: "The man who sells the good places in the procession is ours.",
    from: [
      wiki("Abydos,_Egypt", "Abydos, Egypt"),
      { t: "The Met, a journey to Abydos", u: "https://www.metmuseum.org/art/collection/search/557765" },
    ],
  },
  {
    id: "oracle",
    part: "gods",
    t: "When the god’s boat stops",
    opens: /oracle|god’s boat|set it down in the middle of the road|the god moved/i,
    wall: "amun-boat-fresh",
    real: "On feast days, priests carried the god through the streets in a boat on their shoulders, and people asked it questions. The god was believed to answer by moving the men who carried it.",
    guess:
      "We can’t know what the priests thought was happening. Some of them may have believed that they were pushed, and some of them may have done the pushing. Your high priest could be either.",
    made: "The day that the god refuses to go through your city is ours.",
    from: [
      {
        t: "The Met, a stela showing the god’s procession",
        u: "https://www.metmuseum.org/art/collection/search/544766",
      },
    ],
  },
  {
    id: "gods-wife",
    part: "gods",
    t: "The God’s Wife of Amun",
    opens: /god’s wife/i,
    wall: "amun-boat-worn1",
    real: "She was the highest priestess of Amun at Thebes. From about seventy years before this game, she had to be a pharaoh’s daughter, and she wasn’t expected to marry. She adopted another pharaoh’s daughter to follow her.",
    guess:
      "The office was at its strongest a few hundred years after your time. In the game she’s already about as powerful as that.",
    made: "Merytmut, and everything that she wants.",
    from: [wiki("God%27s_Wife_of_Amun", "God’s Wife of Amun")],
  },
  {
    id: "robbers",
    part: "people",
    t: "The tomb robbers",
    opens: /robbed (the )?tomb|tombs? (was|were|had been) (opened|robbed)|robbers|stripped the gold/i,
    wall: "masons-fresh",
    real: "Royal tombs were being robbed in your father’s time and before it, and some of the trials have survived. In one confession, from about forty-five years before this game, a man says that they stripped off the gold that they found on the mummy of a pharaoh. Suspects were beaten when they were questioned, and the punishment was death.",
    made: "The robbers whom you catch, and whoever has been paid to look away.",
    from: [wiki("Papyrus_Leopold_II", "Papyrus Leopold II")],
  },
  {
    id: "strike",
    part: "stories",
    t: "The men who sat down",
    story: "hunger",
    wall: "carpenters-old",
    real: "The scribe’s story is true, and it’s the oldest strike that we have a record of. In the 29th year of Ramesses III, the men who cut the royal tombs hadn’t been given their grain. They walked out past the guard posts and sat down behind a temple. They said that hunger and thirst had driven them there, that they had no clothing, no fish and no vegetables, and that somebody should write to the pharaoh.",
    guess:
      "They were paid, but not all of it, and not for long. They had to stop work again before they got everything that they were owed.",
    made: "The stonecutters at Memphis who ask for shoes are ours.",
    from: [
      {
        t: "Records of the strike, translated by Paul J. Frandsen",
        u: "https://libcom.org/article/records-strike-egypt-under-ramses-iii-c1157bce",
      },
      wiki("Deir_el-Medina_strikes", "Deir el-Medina strikes"),
    ],
  },
  {
    id: "harem",
    part: "stories",
    t: "The plot in the women’s house",
    story: "family",
    wall: "hathor-old",
    real: "Tiye, a wife of Ramesses III, plotted to put her son Pentawere on the throne. Some of the plotters made people out of wax, to use as magic. The court gave many of the accused new names in its records, such as “Re hates him”. Two of the judges were caught drinking with the accused women, and had their noses and ears cut off.",
    guess:
      "For a long time nobody knew whether the plot had worked. Then a scan of the pharaoh’s mummy showed that his throat had been cut to the bone, so it very probably did kill him. Her son still didn’t become pharaoh.",
    made: "The scribe says that a doctor was in it. We couldn’t find one in the records that we checked.",
    from: [
      wiki("Harem_conspiracy", "Harem conspiracy"),
      wiki("Judicial_Papyrus_of_Turin", "Judicial Papyrus of Turin"),
    ],
  },
  {
    id: "akhenaten",
    part: "stories",
    t: "The pharaoh who was crossed out",
    story: "priests",
    wall: "thutmose-old",
    real: "Akhenaten said that he was the only link between the people and his god, the Aten. He died in the 17th year of his reign. Later pharaohs left him off the official lists, as if he had never lived, and used the blocks of his temples inside their own buildings. The records that had to mention him really do say “that criminal”.",
    made: "The scribe putting an arm into the gap in a wall to feel for his name.",
    from: [wiki("Akhenaten")],
  },
  {
    id: "hatshepsut",
    part: "stories",
    t: "Cutting out a name",
    story: "name",
    wall: "horus-old",
    real: "Hatshepsut ruled as pharaoh, wore the false beard in her statues, and sent ships to Punt for incense. Late in the next reign, men began to take her name and her figure off the walls. They missed some, in the dark corners.",
    guess:
      "Nobody knows the reason. It may not have been hatred, because it was begun so long after she was gone. Perhaps it was to make it look as though the throne had passed from man to man.",
    made: "What people at your court think of you when you do it to somebody else.",
    from: [wiki("Hatshepsut")],
  },
  {
    id: "pepi",
    part: "stories",
    t: "The boy pharaoh and the dancer",
    story: "gov",
    real: "The letter is real, and it’s carved on a tomb at Aswan. Pepi II, who came to the throne at about six, had heard that a man named Harkhuf was bringing him a dancer from the far south. He tells Harkhuf to put good men around the dancer on the boat, in case he falls in the water, and to check on him ten times a night.",
    guess:
      "Old lists say that Pepi ruled for more than ninety years. The last date that anybody has found is from about his 62nd, so he may not have ruled for quite so long. The governors did grow strong while the pharaoh grew weak, and his kingdom came apart soon after he died.",
    made: "We couldn’t find that he outlived all of his sons, as the scribe says. One who was probably his son did rule after him, for about a year.",
    from: [
      wiki("Pepi_II", "Pepi II"),
      {
        t: "The letter in English",
        u: "https://nearchaeology.blogspot.com/2013/04/harkuf-and-dancing-pygmy.html",
      },
    ],
  },
  {
    id: "amenemhet",
    part: "stories",
    t: "The advice of a murdered man",
    story: "army",
    wall: "scribes-old",
    real: "The book is real. In it, the pharaoh Amenemhet tells his son how his own guards attacked him in the night, and warns him not to trust anybody. Student scribes were still copying it hundreds of years later.",
    guess:
      "It’s written as if the dead man were speaking, so somebody else must have written it. A later Egyptian book gives the credit to a scribe named Khety. It may have been meant to help the son keep his throne.",
    made: "The scribe’s forty copies, and the beatings for spelling.",
    from: [wiki("Instructions_of_Amenemhat", "Instructions of Amenemhat")],
  },
  {
    id: "kadesh",
    part: "stories",
    t: "The victory at Kadesh",
    story: "war",
    wall: "horus-worn1",
    real: "Ramesses II really was fooled by two men on the road, who told him that the Hittites were far away. The battle ended with nobody winning. He had it written up as a great victory on temple after temple, and the two men are in the story as he tells it. The Hittites wrote that he had left in defeat. Fifteen years later the two sides made peace, and copies of the treaty have survived.",
    made: "The lies that you can carve about your own battles.",
    from: [wiki("Battle_of_Kadesh", "Battle of Kadesh")],
  },
  {
    id: "smiting",
    part: "people",
    t: "Why is the pharaoh holding him by the hair?",
    opens: /victory stela/,
    wall: "smiting-kush-fresh",
    real: "The picture is one of the oldest in Egypt. Narmer holds a man by the hair and lifts a mace on a palette made about 3100 BC, 2,000 years before this game, and Roman emperors were still being carved in the same pose more than 1,000 years after it. By then nobody had fought with a mace for a very long time. It didn’t have to show something that had happened. It said that the pharaoh wins, because that was what a pharaoh was for. The pictures on your stelae were copied in the 1820s from two temples of Ramesses II in Nubia.",
    guess: "It’s often hard to say whether one of these scenes was carved after a real battle.",
    made: "The carver, the trader, the mother and everybody else who talks about your stela are ours. For Libya, we put together the pharaoh from one side of a doorway and the prisoner from the other side. We left out the writing, because it names Ramesses. The commander’s name is ours too. We’ve found no victory stone that gives a commander the credit.",
    from: [
      {
        t: "Alice Stevenson, Mace, UCLA Encyclopedia of Egyptology",
        u: "https://journalpub.escholarship.org/nelc_uee/article/3967/galley/2543/download",
      },
      {
        t: "Reed College, a stock scene that was used for three thousand years",
        u: "https://www.reed.edu/reed-magazine/articles/2017/object-of-study-landvatter.html",
      },
      wiki("Narmer_Palette", "Narmer Palette"),
      wiki("Temple_of_Beit_el-Wali", "Temple of Beit el-Wali"),
    ],
  },
  {
    id: "enemy-stone",
    part: "people",
    t: "The pharaoh on the ground",
    opens: /There’s a stone (beside|at|outside)|put up a stone/,
    wall: "beaten-by-kush-fresh",
    real: "About 350 years after this game begins, King Piye of Kush came down the river and took Egypt. He put up a stone in his own temple at Napata, and on it the rulers of Egypt lie on their bellies in front of him, with the royal snake on their foreheads. The pharaoh in our picture is one of them. About fifty years later the Assyrians took Memphis, and their king put up a stone with an Egyptian kneeling on a rope. He may be the pharaoh Taharqa, or his son.",
    guess:
      "Egyptians hardly ever carved a battle that they had lost, so we mostly hear about those from the other side.",
    made: "Finding the stone, the person who sits beside it, and the mother who touches the writing. As far as we know, no Libyan chief ever put up a stone like this. The men who stand over him are traced from Egyptian tomb paintings, and the Libyan was some other foreign ruler until we gave him a feather and a side lock. The colours on the pharaoh are ours too, because the drawing of Piye’s stone has only lines.",
    from: [
      wiki("Stele_of_Piye", "Stele of Piye"),
      wiki("Victory_stele_of_Esarhaddon", "Victory stele of Esarhaddon"),
    ],
  },
  {
    id: "nubia",
    part: "land",
    t: "Nubia, and the King’s Son of Kush",
    opens: /Kush|Napata|Nubia/,
    real: "Egypt ruled Nubia for about five hundred years, through a governor called the King’s Son of Kush, who was not really a son of the pharaoh. He collected its gold and sent it down the river by boat. The last one of importance, Panehsy, served your father. He marched north with his soldiers, held Thebes, and was driven back into Nubia by an army, and Egypt never got the country back. The flat-topped mountain at Napata is real, and is called Jebel Barkal today. Thutmose III built there, and both Egyptians and Nubians believed that Amun lived inside it. He was shown there with a ram’s head. Dedun was a Nubian god of incense whom the Egyptians knew.",
    guess:
      "We know almost nothing about who ruled at Napata in these years. Later kings of Kush were chosen when the god was carried out before the candidates, and some historians think that the throne could pass through a king’s sister. We have used both.",
    made: "The king in Napata and everybody there are invented, and their names are borrowed from kings who lived three hundred years later. Nubia is much nearer to Egypt on our map than it really is.",
    from: [
      wiki("Viceroy_of_Kush", "Viceroy of Kush"),
      wiki("Pinehesy"),
      wiki("Jebel_Barkal", "Jebel Barkal"),
      wiki("Dedun"),
    ],
  },
  {
    id: "no-daughter",
    part: "people",
    t: "No daughter of Egypt is given to anyone",
    opens: /daughter of Egypt/,
    real: "Pharaohs married the daughters of foreign kings, and sent none of their own in return. When the king of Babylon asked Amenhotep III for a daughter, he was told that from of old no daughter of the king of Egypt is given to anyone. The king of Babylon quoted the answer back in a letter that still exists.",
    made: "Whether a pharaoh in your place would have broken the rule to gain a country. You may.",
    from: [wiki("Amarna_letter_EA_4", "Amarna letter EA 4")],
  },
  {
    id: "libya",
    part: "land",
    t: "Libya and its herders",
    opens: /Libya/,
    real: "The Meshwesh and the Libu were herders who lived west of the Delta. Egyptian artists drew them with long hair, tattoos and feathers. Ramesses III fought them and settled his captives in army camps inside Egypt, and by your time their chiefs commanded many of the pharaoh’s soldiers. About a hundred years after this game begins, a family of Meshwesh chiefs became pharaohs. Ash was a god of the western desert and its oases.",
    guess:
      "Nobody knows how the Libyans worshipped Ash. The standing stones in our camp are a guess, taken from stone rings that herders raised across the Sahara long before.",
    made: "The camps on our map and where they stand, the ferry landing opposite Buhen where the soldiers’ road to Kush ends, the chief and his people, and what he asks of you. Sending a chief’s son to be raised at the pharaoh’s court is what pharaohs really did with the sons of foreign rulers.",
    from: [wiki("Meshwesh"), wiki("Ash_(deity)", "Ash (deity)")],
  },
  {
    id: "canaan",
    part: "land",
    t: "Canaan and the cedar of Byblos",
    opens: /Canaan|Byblos/,
    real: "Egypt had governed Canaan from Gaza and lost it not long before your father’s time. A story written in these very years tells how a priest named Wenamun sailed to Byblos to buy cedar for the boat of Amun. He was robbed on the way, and the prince of Byblos kept him waiting for months and made him pay in gold, silver, linen, papyrus, hides and rope, where earlier pharaohs had simply been sent the wood. The goddess of Byblos was called the Lady of the town, and Egyptians thought of her as Hathor. Three hundred years earlier, a prince of Byblos named Rib-Hadda wrote to the pharaoh about sixty times, begging for archers against his neighbours. His letters were kept, and so were the neighbours’ letters, which swore that they were the loyal ones. He was driven out of his town in the end.",
    made: "The towns on our map are in the right order along the coast, and far closer to Egypt and to each other than they really are. The prince in the story of Wenamun was named Zakar-Baal, and some of what ours says at dinner is what he said. The priestess, the shipwright and the storm are invented. Towns there really did stand on mounds, because each one was built on the ruins of the last.",
    from: [
      wiki("Rib-Hadda"),
      { t: "Livius, “Wen-Amun”", u: "https://www.livius.org/articles/person/wen-amun/" },
      wiki("Baalat_Gebal", "Baalat Gebal"),
    ],
  },
  {
    id: "quarry-shirts",
    part: "people",
    t: "Six days for a new shirt",
    opens: /in the street outside the leader’s house/i,
    real: "An officer who was in charge of quarry workers wrote to the vizier about 2300 BC. His men had been called to the capital so that they could be given clothes, and it was going to take six days. He said that it only needed one, and that it was getting in the way of his work. The letter was found torn in two.",
    guess: "It’s been suggested that the vizier tore it up himself.",
    made: "Where the clothes had gone, and everybody in the scene except for the angry officer.",
    from: [
      {
        t: "Nigel Strudwick, “Texts from the Pyramid Age”, no. 94",
        u: "https://www.sbl-site.org/wp-content/uploads/2024/11/StrudwickPyramid.pdf",
      },
    ],
  },
  {
    id: "days-off",
    part: "people",
    t: "The list of days off",
    opens: /the reason beside each name/i,
    real: "A big piece of limestone from about 1250 BC lists forty workmen and the days when they stayed away, with the reasons. Most of them were ill. Two had trouble with their eyes, and one had been stung by a scorpion. Others had a burial or a feast to see to. One was away because he was carrying stones for the scribe.",
    made: "The eleven men with the same excuse, and what was behind it.",
    from: [
      {
        t: "University of Hamburg, an ancient Egyptian attendance list",
        u: "https://www.csmc.uni-hamburg.de/publications/aom/mom/54-en.html",
      },
    ],
  },
  {
    id: "two-funerals",
    part: "gods",
    t: "The rich man and the man in the mat",
    opens: /the other man’s wrapped in a mat/i,
    real: "In a story written down about AD 50, a prince named Setne sees a rich man carried out to his grave with loud crying, and then a poor man wrapped in a mat with nobody behind him. He says how much better off the rich man will be. His son takes him to see the next world. The poor man is there in the rich man’s fine linen, because he’d done more good than evil.",
    made: "The meeting at the ferry, the old woman, and who the two men were. The story was written about eleven hundred years after your time.",
    from: [
      { t: "The story of Setne and Si-Osire in English", u: "https://www.attalus.org/egypt/khamuas.html" },
    ],
  },
  {
    id: "ibis-jars",
    part: "gods",
    t: "One god in one jar",
    opens: /one of the god’s own birds inside/i,
    real: "People gave the god Thoth wrapped ibises, his own birds, and there were huge numbers of them in underground galleries. In 172 BC a temple scribe named Hor wrote that the work had been done dishonestly for years. Six men were locked up, and there was a new rule: one god in one jar.",
    guess: "The papers don’t say just what the men had done.",
    made: "The jar full of reeds, and the woman who opened it. All of this is much later than your time.",
    from: [{ t: "The archive of Hor in English", u: "https://www.attalus.org/egypt/ibis_cult.html" }],
  },
  {
    id: "village-club",
    part: "people",
    t: "The rules of a club",
    opens: /nobody may eat with a man who’s been put out/i,
    real: "A club at Thebes wrote down its rules between 109 and 106 BC. There were fines for insults, and for drinking more than your share of the wine. When a member died, the others helped with the burial. Nobody could eat or drink with somebody who’d been put out, or go to his burial, until he came back to the club.",
    made: "The joke, the boat and the beer money. The rules are about a thousand years later than your time.",
    from: [
      {
        t: "The rules of the club in English",
        u: "https://www.attalus.org/egypt/religious_association_documents.html",
      },
    ],
  },
  {
    id: "heart-to-memphis",
    part: "people",
    t: "His heart has gone to Memphis",
    opens: /his heart had gone off to Memphis without him/i,
    real: "It’s from a letter in a schoolbook, copied about 1200 BC. The writer says that his heart has slipped away and is sailing to a place that it knows. He sits and waits for news from Memphis, and he can’t do any of his work. At the end he asks the god Ptah to come and take him there.",
    made: "The grain, the woman with the onions, and the letter that somebody else opened.",
    from: [
      {
        t: "Adolf Erman, “The Literature of the Ancient Egyptians”, 1927",
        u: "https://archive.org/details/in.ernet.dli.2015.532519",
      },
    ],
  },
  {
    id: "boundary-stones",
    part: "gods",
    t: "The stones that nobody could pass",
    opens: /stones around the god’s ground/i,
    real: "Around 1740 BC the pharaoh Neferhotep set up stones at the two ends of a part of the graveyard at Abydos. They say that nobody may walk there. Anybody who’s found between them, even a priest, is to be branded, and an official who has a tomb made there is to be reported. Other people had a place of their own to be buried in.",
    made: "The grandmother, the money, and the night when the stones moved.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 1, 766 to 772",
        u: "https://archive.org/details/JamesHenryBreastedAncientRecordsOfEgyptTheFirstThroughTheSeventeenthDynasties.Vo",
      },
    ],
  },
  {
    id: "frontier-pools",
    part: "land",
    t: "Letting the herders in to drink",
    opens: /two hundred herding people outside/i,
    real: "In a letter from about 1200 BC, a frontier official reports that he’s let the tribes of the Shasu, who were herders, pass through a fortress to the pools of Pithom. He says that it was done to keep them and their animals alive.",
    made: "The officer who let the children in before he was told to, the sick goats, and the three strangers.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 3, 638",
        u: "https://archive.org/details/ancientrecordsof03brea",
      },
    ],
  },
  {
    id: "night-of-lamps",
    part: "gods",
    t: "The night of lamps",
    opens: /the night of lamps/i,
    real: "Herodotus, a Greek who came to Egypt about 450 BC, says that at one feast at Sais everybody burned lamps around their houses all night. They were flat dishes of oil and salt, with the wick floating on top. People who couldn’t come to Sais lit lamps at home, so there were lights all over Egypt.",
    guess:
      "We don’t know how old the feast was. Herodotus says that there was a sacred story behind it, and he doesn’t tell it.",
    made: "The dark house, and everybody who lives in that street.",
    from: [{ t: "Herodotus 2.62 in English", u: "https://lexundria.com/hdt/2.62/mcly" }],
  },
  {
    id: "scribes-insults",
    part: "people",
    t: "The letter full of sums",
    opens: /insulting each other by letter/i,
    real: "In a long letter that was copied out in schools, a scribe named Hori makes fun of another scribe. He asks him how many bricks a ramp needs, how many men it takes to move an obelisk, and how much food to give to soldiers who are digging a lake. He clearly doesn’t think that he’ll get the right answers.",
    made: "The two teachers, and the boy who sweeps the school.",
    from: [wiki("Papyrus_Anastasi_I", "Papyrus Anastasi I")],
  },
  {
    id: "clay-and-straw",
    part: "people",
    t: "Don’t laugh at a blind man",
    opens: /the blind harpist who walked into the table/i,
    real: "A book of advice by a man named Amenemope tells you not to laugh at a blind man, tease a dwarf, or make life hard for somebody who’s lame. It says that a person is clay and straw, and the god is the builder. Blind harpists are often shown in tombs, and some of the songs beside them say that nobody can take what they own with them.",
    made: "The feast, the table, and the people who moved it.",
    from: [
      {
        t: "The Instruction of Amenemope in English",
        u: "https://crcc.org/wp-content/uploads/2024/01/The-Instruction-of-Amenemope.pdf",
      },
      {
        t: "Ancient Egypt Online, the song of the harper",
        u: "https://ancientegyptonline.co.uk/harper-song/",
      },
    ],
  },
  {
    id: "seven-scorpions",
    part: "gods",
    t: "Isis at the door",
    opens: /the house with the red door/i,
    real: "It’s from a story about Isis. She came to a rich woman’s house with seven scorpions, dressed as a poor stranger, and the door was shut on her. A poor girl took her in. The scorpions were angry, and one of them stung the rich woman’s child. Isis heard him crying, and she made him well. Then the rich woman gave the poor girl everything she had.",
    made: "That it happened to you. In the story nobody asks why the door was shut, so we did.",
    from: [
      {
        t: "Ancient Egypt Online, Isis and the seven scorpions",
        u: "https://ancientegyptonline.co.uk/isisscor/",
      },
    ],
  },
  {
    id: "hungry-horses",
    part: "people",
    t: "The hungry horses",
    opens: /your stables on the way up from the boat/i,
    real: "Around 730 BC Piye, who ruled from Napata in the south, took Hermopolis after a siege. On his victory stone it says that he went to the stables, and saw that the horses had been left to go hungry. He swore that it hurt him more than anything else that the beaten ruler had done.",
    made: "The keeper, the street beside the wall, and what became of the grain.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 4, 850",
        u: "https://archive.org/details/in.ernet.dli.2015.231361",
      },
    ],
  },
  {
    id: "enemies-of-osiris",
    part: "gods",
    t: "Fighting for the boat of Osiris",
    opens: /the enemies of Osiris, and run at his boat/i,
    real: "Around 1860 BC an official called Ikhernofret was sent to Abydos to look after the feast of Osiris. He wrote that he drove back those who attacked the god’s boat, and struck down the enemies of Osiris.",
    guess:
      "Most people who study it think that this was acted out, with people playing the two sides. Nobody wrote down who had to be the enemies.",
    made: "That it was always one poor street.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 1, 669",
        u: "https://archive.org/details/JamesHenryBreastedAncientRecordsOfEgyptTheFirstThroughTheSeventeenthDynasties.Vo",
      },
    ],
  },
  {
    id: "road-without-water",
    part: "land",
    t: "The road without water",
    opens: /there’s no water on the road/i,
    real: "Around 1277 BC the second Ramesses was told about a land with a lot of gold in it. When the gold-washers went there, only half of them arrived, because the rest died of thirst on the road with their donkeys. Earlier pharaohs had dug for water there and found none. He had another well dug, and the stone says that the water came.",
    made: "The young man, his father, and the donkey that pulls to the left.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 3, 286 and after",
        u: "https://archive.org/details/ancientrecordsof03brea",
      },
    ],
  },
  {
    id: "book-of-dreams",
    part: "gods",
    t: "The book of dreams",
    opens: /The reader of dreams looked it up in her book/i,
    real: "There’s a papyrus from about 1220 BC with a long list of dreams, and each is marked as good or bad. The word for bad is written in red. To look out of a window is good. To see your own bed on fire is bad.",
    made: "The judge, his reader, and the sixty people on the steps.",
    from: [
      {
        t: "British Museum, the Dream Book",
        u: "https://artsandculture.google.com/asset/the-dream-book/MwFiHsBS2T_Qug?hl=en",
      },
    ],
  },
  {
    id: "game-in-a-tomb",
    part: "gods",
    t: "A game against a dead man",
    opens: /down in front of the senet board/i,
    real: "In a story written down around 250 BC, a prince called Setne goes into a tomb at Memphis to take a magic book. The dead man who owns it says that they should play a board game for it. The dead man wins, three times.",
    made: "The girl, the ring, and whoever it was that she played with.",
    from: [
      {
        t: "Attalus, the story of Setne and the book of Thoth",
        u: "https://www.attalus.org/egypt/setne.html",
      },
    ],
  },
  {
    id: "i-was-here",
    part: "people",
    t: "“I was here”",
    opens: /written on Djoser’s wall/i,
    real: "Djoser’s monuments at Saqqara were already more than a thousand years old when people began to visit them for pleasure. Some of them wrote on the walls in ink that they’d come, and you can still read it there. One was a scribe who’d gone for a walk with his brother.",
    made: "The young scribe, and the old woman with her broom.",
    from: [
      {
        t: "Steven Snape, “The Complete Cities of Ancient Egypt”, on tourism",
        u: "https://erenow.org/ancient/the-complete-cities-of-ancient-egypt/22.php",
      },
      {
        t: "Atlas Obscura, the visitors’ writing at Saqqara",
        u: "https://www.atlasobscura.com/places/south-pavilion-graffiti",
      },
    ],
  },
  {
    id: "race-by-night",
    part: "people",
    t: "The race by night",
    opens: /from Memphis to the Fayum and back/i,
    real: "Around 685 BC the pharaoh Taharqa had soldiers who trained by running every day. He had a stone put up beside the road about their race from Memphis to the Fayum and back, which is about a hundred kilometres. They ran the first half in the dark, when it’s cooler, and got there at sunrise. He drove out in his chariot to watch, and ran a part of it with them, and the first ones home were given prizes.",
    made: "The runners, the bets, and the boy who carries the water. In the game it can happen long before Taharqa.",
    from: [
      {
        t: "Immortal Egypt, an article on Taharqa’s race",
        u: "https://www.immortalegypt.co.uk/post/ancient-egypt-at-the-olympics",
      },
    ],
  },
  {
    id: "desert-roads",
    part: "land",
    t: "Roads through the desert",
    opens: /how to lay a road|we can lay one at a time/i,
    real: "Nearly everything went by river, but the gold didn’t lie beside it. About two hundred years before this game begins, the pharaoh Seti went out to look at the way to the gold mines east of Edfu. In a small temple that he had cut into the cliff there, he says how bad a road is when there’s no water on it, and that he had a well dug for the people who had to walk it. The way to Canaan ran along the coast from the edge of the Delta to where Rafah is now, with forts and wells about a day’s walk apart. Seti had them carved on a wall at Karnak, most of them with their names.",
    guess:
      "Ramses the Great had forts in the west as well. The furthest one that we know of is on the coast, near Marsa Matruh, and its writing says that it stands on the land of the Libyans. Whether a laid road joined them isn’t known.",
    made: "That builders of a guild laid these roads, how long it took them, and everybody whom you hear from about it.",
    from: [
      {
        t: "Eastern-desert.com, the temple at Kanais",
        u: "https://www.eastern-desert.com/kanais_temple_.html",
      },
      wiki("Way_of_Horus_(Ancient_Egypt)", "Way of Horus"),
      wiki("Zawyet_Umm_El_Rakham", "Zawyet Umm El Rakham"),
    ],
  },
  {
    id: "sphinx-roads",
    part: "gods",
    t: "Roads lined with sphinxes",
    opens: /with sphinxes along it|sphinxes of Ramses/i,
    real: "The road from Karnak to the temple at Luxor is 2.7 kilometres long, and more than a thousand statues have been counted along it. Some are rams, and some are lions with a person’s head. It took about a thousand years, and it was only finished under Nectanebo I, who came long after this game. In front of Karnak stand rams with a small pharaoh between their front feet. Ramses the Great put his name on them, though they were probably made before him. Around the time when this game begins the high priest Pinedjem seems to have brought them over from Luxor, about a hundred of them, and he added his own name.",
    guess:
      "Every year a procession left the temple of Osiris at Abydos and went out through the desert to an old tomb that people believed was his. We don’t know that anybody ever put sphinxes beside that way.",
    made: "The carvers’ jokes, the dog, and the names that the soldiers gave to the sphinxes.",
    from: [
      {
        t: "Digital Karnak, the western processional way",
        u: "https://digitalkarnak.ucsc.edu/western-processional-way",
      },
      wiki("Avenue_of_Sphinxes", "Avenue of Sphinxes"),
      { t: "Brown University, Abydos", u: "https://sites.brown.edu/archaeology/?p=626" },
    ],
  },
  {
    id: "two-embalmers",
    part: "gods",
    t: "Two embalmers in court",
    opens: /two embalmers are holding on to it/i,
    real: "In 111 BC an embalmer took another one to court, because he’d taken a dead man from a family that belonged to the first one by an old contract. The contract was brought and read out, and the other man gave way.",
    made: "The baker, his widow, and his ring.",
    from: [
      {
        t: "Attalus, two embalmers in court",
        u: "https://www.attalus.org/egypt/sharunah.html",
      },
    ],
  },
  {
    id: "what-the-river-took",
    part: "land",
    t: "What the river took",
    opens: /The river’s taken twenty steps of my field/i,
    real: "Herodotus was told that if the river carried off a part of somebody’s land, they could go to the pharaoh. He sent people to measure how much was gone, and from then on they paid less.",
    made: "The neighbour whose field had grown. Herodotus doesn’t say what happened when the river gave land to somebody.",
    from: [
      {
        t: "Herodotus, 2.109",
        u: "https://lexundria.com/hdt/2.109/mcly",
      },
    ],
  },
  {
    id: "families",
    part: "people",
    t: "Everybody’s brother",
    opens: /call most of them my brother|calls everybody his brother/i,
    real: "Egyptian had words for father, mother, son, daughter, brother and sister, and none for cousin, uncle or nephew. The word for brother was used for all of them, and for friends and equals too, so a letter to “my brother” doesn’t tell us who he was. Some families did write down their line. A priest of Memphis called Ankhefensekhmet, who lived about 300 years after this game begins, had more than sixty generations of his ancestors carved in stone, with the pharaoh they had served written beside many of them. The block is in Berlin.",
    guess:
      "Nobody knows how much of Ankhefensekhmet’s list is right. The oldest names on it would have lived more than a thousand years before him.",
    made: "The scroll at court, and who in the game is related to whom.",
    from: [
      {
        t: "Marcelo Campagno, “Kinship and Family Relations”, UCLA Encyclopedia of Egyptology",
        u: "https://escholarship.org/uc/item/7zh1g7ch",
      },
      wiki("Genealogy_of_Ankhefensekhmet", "Genealogy of Ankhefensekhmet"),
    ],
  },
  {
    id: "judge-khety",
    part: "book",
    t: "The judge who was too fair",
    opens: /because he wouldn’t favour his family/i,
    real: "On the wall of Rekhmire’s tomb at Thebes, from about 1450 BC, a new vizier is told how to judge. He’s warned about one called Khety, who was so afraid that people would say he helped his own family that he ruled against them even when they were right. That, it says, is more than justice.",
    made: "The two brothers and the house.",
    from: [
      {
        t: "James Henry Breasted, “Development of Religion and Thought in Ancient Egypt”, 241 to 244",
        u: "https://sacred-texts.com/egy/rtae/rtae11.htm",
      },
    ],
  },
  {
    id: "stolen-hides",
    part: "people",
    t: "The hides that soldiers took",
    opens: /said that the hides were for you/i,
    real: "Around 1310 BC the pharaoh Horemheb had new laws carved at Karnak against people who robbed the poor in the pharaoh’s name. One is about soldiers who went from house to house and took hides. From then on, a soldier who did it was to have a hundred blows and give the hides back.",
    made: "The herdsman, the officer and the white mark.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 3, 54 to 57",
        u: "https://archive.org/details/ancientrecordsof03brea",
      },
    ],
  },
  {
    id: "eloquent-peasant",
    part: "book",
    t: "The man who spoke too well",
    opens: /at the gate whose donkeys were stolen/i,
    real: "It’s from a story of about 1900 BC. A man from the country is robbed on the road, and he complains nine times. He speaks so well that the pharaoh tells the judge not to answer, so that he’ll go on, and has it all written down. The man’s family is fed in secret. In the end he wins.",
    made: "Everything that he says here. The words in the old story are different, though the rudder and the scale are in it too.",
    from: [
      {
        t: "Adolf Erman, “The Literature of the Ancient Egyptians”, 116 to 131",
        u: "https://archive.org/details/in.ernet.dli.2015.532519",
      },
    ],
  },
  {
    id: "office-for-sale",
    part: "people",
    t: "A post that was sold",
    opens: /and he’s sold it. I mean the post/i,
    real: "Around 1650 BC a man called Kebsi owed sixty deben of gold to somebody in his family, and he couldn’t pay. So he gave him his post as governor of Elkab. The contract was carved on a stone and put up in the temple at Karnak, where it was found.",
    made: "What the gold was for, and which of them was better at it.",
    from: [
      {
        t: "Wikipedia, the Juridical Stela",
        u: "https://en.wikipedia.org/wiki/Juridical_Stela",
      },
    ],
  },
  {
    id: "weshptah",
    part: "people",
    t: "He didn’t hear",
    opens: /He didn’t hear what you said/i,
    real: "Around 2450 BC the pharaoh went to look at a new building with his vizier Weshptah, and praised him for it. Then he saw that Weshptah hadn’t heard him. He had doctors fetched, and a case of writings. They told him that nothing could be done, and he went to his room and prayed. He paid for the burial himself.",
    made: "The sentence that he didn’t finish, and the third gate.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 1, 242 to 249",
        u: "https://archive.org/details/JamesHenryBreastedAncientRecordsOfEgyptTheFirstThroughTheSeventeenthDynasties.Vo",
      },
    ],
  },
  {
    id: "heard-in-secret",
    part: "people",
    t: "Heard in secret",
    opens: /because this is about somebody in your own house/i,
    real: "Around 2300 BC an official called Weni wrote in his tomb that there’d been a charge against a queen. The pharaoh had him hear it alone, with one other judge. No vizier was told. He wrote it down himself. He was very proud of having been trusted, and he never says what she’d done.",
    made: "The cousin, the girl with the comb, and all of the letters.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 1, 310",
        u: "https://archive.org/details/JamesHenryBreastedAncientRecordsOfEgyptTheFirstThroughTheSeventeenthDynasties.Vo",
      },
    ],
  },
  {
    id: "punished-for-ever",
    part: "people",
    t: "From son to son, for ever",
    opens: /anybody who asks for mercy for him will be punished/i,
    real: "Around 1600 BC a man called Teti, son of Minhotep, was put out of the temple at Coptos, because he’d sheltered an enemy there. The pharaoh’s order was carved on the gate. He lost his post and his food, from son to son. If any ruler ever forgave him, that ruler wouldn’t be crowned, and any official who asked for him would lose his land.",
    made: "His daughter, and why he did it. The order doesn’t say.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 1, 777 to 780",
        u: "https://archive.org/details/JamesHenryBreastedAncientRecordsOfEgyptTheFirstThroughTheSeventeenthDynasties.Vo",
      },
    ],
  },
  {
    id: "head-of-a-goose",
    part: "book",
    t: "The head of a goose",
    opens: /what he did with the goose/i,
    real: "It’s from an old story about the pharaoh Khufu. An old man called Djedi could join a cut-off head back on. The pharaoh wanted to see it done with a prisoner. Djedi told him that it wasn’t allowed to do that to people, so they brought him a goose. It stood up and cackled.",
    made: "The nobleman, the cloak, and who the prisoner was.",
    from: [
      {
        t: "Adolf Erman, “The Literature of the Ancient Egyptians”, 41 to 43",
        u: "https://archive.org/details/in.ernet.dli.2015.532519",
      },
    ],
  },
  {
    id: "loud-hippos",
    part: "book",
    t: "The hippos were too loud",
    opens: /the hippos in the pool at Thebes/i,
    real: "In an old story, a ruler in the north sent a message to Thebes and asked for its hippo pool to be cleared, because the noise kept him awake day and night. He was hundreds of kilometres away. The ruler of Thebes was silent for a long time, because he didn’t know what to answer. The end of the story is lost. In real life the two sides did go to war.",
    guess:
      "Nobody knows for certain what the message meant. It may have been an insult, a riddle, or an excuse to start a war.",
    made: "The leader of Coptos, and his three reasons. In the story it’s a far-off ruler who complains, and not a neighbour.",
    from: [
      {
        t: "Adolf Erman, “The Literature of the Ancient Egyptians”, 165 and after",
        u: "https://archive.org/details/in.ernet.dli.2015.532519",
      },
    ],
  },
  {
    id: "the-lent-god",
    part: "gods",
    t: "The god who was lent",
    opens: /So we lent him Khonsu/i,
    real: "A stone from about 350 BC says that a pharaoh once lent a statue of Khonsu to a foreign ruler, whose daughter was ill. She got well. The ruler kept the god for three years and nine months. Then he dreamed that it flew away to Egypt as a golden falcon, and he sent it home with many gifts.",
    guess:
      "The stone pretends to be about a thousand years older than it is. Priests of Khonsu probably made it to show how strong their god was.",
    made: "Tyre, the figs, and what had happened to the statue.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 3, 429 to 447",
        u: "https://archive.org/details/ancientrecordsof03brea",
      },
    ],
  },
  {
    id: "send-me-a-son",
    part: "people",
    t: "Send me one of your sons",
    opens: /I won’t marry one of my own servants/i,
    real: "Around 1325 BC a pharaoh’s widow wrote to the ruler of the Hittites. She said that her husband was dead, that she had no son, and that she’d never marry one of her servants, and she asked him for one of his sons. He thought that it was a trick, and sent somebody to find out. In the end he sent a prince, who died on the way.",
    guess: "Many people think that she was the widow of Tutankhamun, but nobody is sure.",
    made: "Here it’s the other way round, and somebody writes to Egypt. The cousin and the merchant are made up.",
    from: [
      {
        t: "Wikipedia, Dakhamunzu",
        u: "https://en.wikipedia.org/wiki/Dakhamunzu",
      },
    ],
  },
  {
    id: "the-gods-let-him-off",
    part: "gods",
    t: "The gods who let him off",
    opens: /The god at the hill let me off/i,
    real: "Herodotus says that the pharaoh Amasis used to steal when he was young. The people he’d robbed took him to the oracles. Some of the gods said that he’d done it, and some let him off. When he was pharaoh, he gave nothing to the temples of the gods who’d let him off, because they’d been wrong.",
    made: "The treasurer, the cooking pot, and the old woman.",
    from: [
      {
        t: "Herodotus, 2.174",
        u: "https://lexundria.com/hdt/2.172-2.174/mcly",
      },
    ],
  },
  {
    id: "thief-of-your-own",
    part: "people",
    t: "A thief of your own",
    opens: /he’s your thief, and not theirs/i,
    real: "Around 1070 BC, just when this game begins, an Egyptian called Wenamun was robbed in a harbour abroad by one of his own crew. He asked the ruler there to pay for it. The ruler said that he would have, if the thief had come from his land, but this one belonged to Wenamun’s own ship.",
    guess: "Many people think that the report is a story, and not a real report.",
    made: "The merchant, the cup, and the rower.",
    from: [
      {
        t: "Robert Ritner, “The Libyan Anarchy”, no. 18",
        u: "https://www.sbl-site.org/wp-content/uploads/2024/11/Ritner.pdf",
      },
    ],
  },
  {
    id: "man-under-the-mat",
    part: "book",
    t: "The man on the island with the snake",
    opens: /the one about the man on the island with the snake/i,
    real: "It’s one of the oldest stories in the world, from about 1900 BC. An official is coming home from a journey that went badly, and he’s afraid to face the pharaoh. One of his men tells him how he was once shipwrecked on an island, where a huge snake was kind to him. The official isn’t comforted at all.",
    made: "The man under the mat, and what he’d done.",
    from: [
      {
        t: "Adolf Erman, “The Literature of the Ancient Egyptians”, 1927, page 30",
        u: "https://archive.org/details/in.ernet.dli.2015.532519",
      },
    ],
  },
  {
    id: "festival-of-drunkenness",
    part: "gods",
    t: "The festival of drunkenness",
    opens: /festival of drunkenness/i,
    real: "It was held for Hathor, and also for Mut and Sekhmet, in the first month of the year, when the river was up. People lit lamps, drank until they slept, and were woken by drums, so that they could see the goddess and she could see them. Behind it was the story of how the angry goddess was sent to kill everybody, and was stopped with red beer that she took for blood. In about 1470 BC the pharaoh added a porch of drunkenness to a temple at Karnak, and a hymn from Dendera shows that the festival was still held about 1,400 years later. It went on in private houses and at shrines as well as in the great temples, and people of every rank drank together.",
    guess:
      "It seems to have gone in and out of fashion, and we’ve found nothing that ties it to the years of this game. It’s thought that a few people stayed sober to look after the rest, and that people asked the goddess for something for everybody, and not only for themselves.",
    made: "The winemakers asking for it, what it costs, the pharaoh in a borrowed cloak, everything that people say that night, the goose, and what it does to a city that has turned against you.",
    from: [
      {
        t: "Harvard Gazette, a talk by Betsy Bryan, who dug up the porch",
        u: "https://news.harvard.edu/gazette/story/2026/11/a-nice-orderly-festival-of-drunkenness/",
      },
      {
        t: "NBC News, “Sex and booze figured in Egyptian rites”",
        u: "https://www.nbcnews.com/id/15475319/page/2/",
      },
      {
        t: "American Research Center in Egypt, Betsy Bryan in her own words",
        u: "https://arce.org/wp-content/uploads/files-imported/documents/Bryan%20Transcript.pdf",
      },
    ],
  },
  {
    id: "poems-and-tales",
    part: "people",
    t: "The poems and tales in your rooms",
    opens:
      /Before he died my people went to him|by the third year they’d stopped|washed up on an island|runs away on the night|beside a man with a harp|a crocodile would kill him|A man named Amenemope/i,
    real: "All seven are real, and most are older than this game. What you read is what the Egyptians wrote, in translations from 1895 to 1926, shortened where you see three dots. The love songs, the harper’s song and the Doomed Prince all survive on one papyrus, and the prince’s tale is broken off just where it stops here. The Shipwrecked Sailor is known from a single scroll. Schoolboys copied pieces of Sinuhe for centuries, on bits of stone and pottery. In a village of tomb builders at Thebes, one family kept a whole collection of scrolls at home.",
    guess:
      "Whether Wenamun was a real man. His report is set in the years when this game begins, and it may be a true account or a very good story. The Teaching of Amenemope may be older than the only complete copy, and nobody is sure when it was written.",
    made: "Everything that the master of the scribes says about how they were collected, and both endings that your scribes can write for the Doomed Prince. The handwriting on the screen is real, but it isn’t from these works. It’s from a Book of the Dead made for a man named Imhotep about 800 years later.",
    from: [
      {
        t: "Library of the World’s Best Literature, volume 13, for the songs, Sinuhe and the prince",
        u: "https://www.gutenberg.org/ebooks/34408",
      },
      {
        t: "Petrie, Egyptian Tales, 1895, for the sailor",
        u: "https://archive.org/details/egyptiantalestra07386gut",
      },
      {
        t: "Griffith on the Teaching of Amenemope, 1926",
        u: "https://archive.org/details/in.gov.ignca.26521",
      },
      wiki("Papyrus_Harris_500", "Papyrus Harris 500"),
      {
        t: "University College London, the scrolls of one family at Deir el-Medina",
        u: "https://www.ucl.ac.uk/museums-static/digitalegypt/writing/library/dem.html",
      },
      {
        t: "The Met, Book of the Dead of Imhotep",
        u: "https://www.metmuseum.org/art/collection/search/551786",
      },
    ],
  },
  {
    id: "scrolls-abroad",
    part: "people",
    t: "Did anybody abroad read Egypt’s stories?",
    opens:
      /he told it at my lord’s table|he missed the wind because|One of our boys was herding near your canals|a new scroll in Egypt with a prince of Byblos in it/i,
    real: "Yes, in Nubia. Pieces of a famous Egyptian teaching were found at Amara West, far up the river, and the people who study them call it the first evidence of such works being read outside Egypt. In the report of Wenamun the prince of Byblos says that skill and learning came to his land from Egypt, and he keeps an Egyptian singer named Tentno.",
    guess:
      "Parts of the Teaching of Amenemope are so close to the Book of Proverbs in the Bible that most scholars think that one drew on the other, and usually that the Egyptian text came first. That would mean that it travelled to Canaan somehow.",
    made: "Rulers sending for a scroll, the gifts that they send back, and the ones who come to Egypt to listen. For the Meshwesh we found nothing at all. We also found no sign that anybody sold poems abroad, so nobody does it here.",
    from: [
      {
        t: "Oxford University Research Archive, on the teaching found at Amara West",
        u: "https://ora.ox.ac.uk/objects/uuid:7e028381-3b14-43b4-b7bb-c554e39bb039",
      },
      {
        t: "The Report of Wenamun, translated by Edward Wente",
        u: "https://mqtrinh.github.io/other/egyptian/late-egyptian/wenamun_trans-wente.pdf",
      },
      wiki("Instruction_of_Amenemope", "Instruction of Amenemope"),
    ],
  },
  {
    id: "shedeh",
    part: "people",
    t: "What was shedeh?",
    opens: /\bshedeh\b/i,
    real: "Shedeh was a red drink that was given to gods and to the dead, and love songs compare a girl’s voice to it. For a long time people thought that it was made from pomegranates. In 2006 scientists tested what was left in a jar of it from the tomb of Tutankhamun, and it was made from red grapes.",
    guess:
      "What made it different from other red wine. A late papyrus seems to say that it was strained and heated.",
    made: "The scribes finding out how to make it from the winemakers, and what strangers pay for it.",
    from: [
      wiki("Shedeh"),
      {
        t: "Maria Rosa Guasch-Jané, on the wine in the tomb of Tutankhamun, University of Barcelona",
        u: "https://diposit.ub.edu/handle/2445/42495",
      },
    ],
  },
  {
    id: "boats-to-bubastis",
    part: "gods",
    t: "The boats to Bubastis",
    opens: /full of women with rattles and flutes/i,
    real: "Herodotus says that men and women sailed together to the feast at Bubastis, with rattles and flutes. At every town on the way they pulled in to the bank. Some of the women shouted jokes at the women there, some danced, and some lifted up their clothes. He says that more wine was drunk there than in all the rest of the year.",
    guess: "He was a Greek traveller, and he wrote it about 600 years after this game begins.",
    made: "The women in the three boats, and everything that they shout.",
    from: [{ t: "Herodotus, 2.60", u: "https://lexundria.com/hdt/2.60/mcly" }],
  },
  {
    id: "mud-on-the-line",
    part: "land",
    t: "Mud on the line",
    opens: /lets down a weight on a line/i,
    real: "Herodotus says that when you sail to Egypt, and you’re still a day’s journey from land, a weight let down on a line will bring up mud. He used it to show that the river carries its mud a long way out to sea, and that Egypt is a gift of the river.",
    made: "The pilot, the girl who holds the line, and smelling the mud.",
    from: [{ t: "Herodotus, 2.5", u: "https://lexundria.com/hdt/2.5/mcly" }],
  },
  {
    id: "spear-in-the-river",
    part: "gods",
    t: "The spear in the river",
    opens: /he went blind for ten years/i,
    real: "Herodotus tells of a pharaoh called Pheros. The flood was higher than ever before, and a wind made it rough, so he took a spear and threw it into the water. At once his eyes became ill, and he was blind for ten years.",
    guess:
      "It’s a tale and not history. Pheros is probably just the word “pharaoh”, which Herodotus took for a name.",
    made: "The soldier, and his reasons.",
    from: [{ t: "Herodotus, 2.111", u: "https://lexundria.com/hdt/2.111/mcly" }],
  },
  {
    id: "feeding-the-fleet",
    part: "people",
    t: "Whose turn it is to feed the barge",
    opens: /It’s our turn to feed the barge tonight/i,
    real: "In 656 BC a princess sailed to Thebes to take up a high office in the temple of Amun. The voyage took sixteen days. The leaders of the districts along the river had been told in advance, and each of them had to give her and everybody with her bread, beer, meat and vegetables, one after the other.",
    made: "The small town, and where its bread had come from.",
    from: [
      {
        t: "The Adoption Stela of Nitocris, lines 8 to 11",
        u: "https://www.attalus.org/egypt/adoption_stela.html",
      },
    ],
  },
  {
    id: "clearing-the-channel",
    part: "land",
    t: "The stones in the channel",
    opens: /the fishermen of Elephantine take them out again/i,
    real: "Around 1430 BC the pharaoh Thutmose III found the canal at the cataract blocked with stones, so that no ship could sail through. He had it cleared, and gave it a new name. The words carved on the rock there say that the fishermen of Elephantine are to clear it every year.",
    guess: "Nobody knows how long they really went on with it.",
    made: "The people who lift the stones, and how long it takes them.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 2, 649 and 650",
        u: "https://archive.org/details/ancientrecordsof02brea",
      },
    ],
  },
  {
    id: "stone-and-the-flood",
    part: "land",
    t: "Stone and the flood",
    opens: /stone at Aswan that my people can’t get at/i,
    wall: "ships-worn2",
    real: "The oldest diary that we have on papyrus was written by an official called Merer, about 1,500 years before this game. He and his crew brought limestone by boat to the Great Pyramid, in the months of the flood. They opened the dykes so that the water filled the canals and basins, and boats could come right up to the building site. When the water had gone down again, heavy loads couldn’t be brought there by boat any more, and the crew was sent to do other work. At Aswan, a trench beside the unfinished obelisk may have been a canal that the flood filled, so that big stones could float away from the quarry.",
    guess:
      "The people who measured the trench at Aswan think that it reached the Nile, but nobody has dug all of it. The river itself could be sailed all year, so some stone must have moved in the dry months too. When the flood was at its very highest the current may have been too strong for a loaded boat, and the weeks after it may have been the best.",
    made: "How much more a boat brings in the flood, that the stone is dragged down to the bank before it, and what that costs are ours. So is the master of the boatmen.",
    from: [
      wiki("Diary_of_Merer", "Diary of Merer"),
      {
        t: "Timekeeping at Akhet Khufu, as shown by the Diary of Merer",
        u: "https://arxiv.org/abs/2411.08061",
      },
      {
        t: "Penn State, “Aswan obelisk quarry more than meets the eye”",
        u: "https://www.sciencedaily.com/releases/2007/10/071016131326.htm",
      },
    ],
  },
  {
    id: "mine-props",
    part: "land",
    t: "What held the roof up",
    opens: /pillars of rock (standing|all) (all )?through (the|that) hill/i,
    wall: "smiths-worn1",
    real: "In the gold mines of the eastern desert, miners of the New Kingdom left pillars of rock standing, close enough together to hold the roof up. Many of the mines from the oldest times have fallen in. Most of the mines didn’t go deeper than about thirty metres, because there wasn’t enough air below that.",
    guess:
      "Good rock must have been left behind in those pillars. Miners in other times and places have dug such pillars out at the very end, and let timber hold the roof instead.",
    made: "We found no sign that Egyptian miners used timber in this way. The woodcutters’ props, the years that they add to a mine, and the prop that creaks are ours.",
    from: [
      {
        t: "Klemm, Klemm and Murr, “Gold of the Pharaohs”, Journal of African Earth Sciences, 2001",
        u: "https://personal.utdallas.edu/~rjstern/egypt/PDFs/CE%20Desert/KlemmAU.JAES01.pdf",
      },
    ],
  },
  {
    id: "stone-coming-down",
    part: "land",
    t: "The stone barge",
    opens: /thirty boats pulling it/i,
    real: "Around 1470 BC two obelisks were brought down the river to Thebes on one enormous barge. A temple wall shows it, pulled by three rows of boats, with about thirty in all and hundreds of men at the oars.",
    made: "The narrow channel, and whether to move over.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 2, 322 to 330",
        u: "https://archive.org/details/ancientrecordsof02brea",
      },
    ],
  },
  {
    id: "monkey-on-board",
    part: "land",
    t: "Monkeys on board",
    opens: /a monkey at the top of our mast/i,
    real: "Around 1470 BC Egyptian ships came home from Punt, a land far to the south. The wall that tells of it lists what was on board: incense trees, ebony, ivory, gold, dogs, skins of the southern panther, and apes and monkeys. In the pictures, monkeys walk about on the ropes.",
    made: "The trader, and what the monkey was holding.",
    from: [
      {
        t: "James Henry Breasted, “Ancient Records of Egypt”, volume 2, 265",
        u: "https://archive.org/details/ancientrecordsof02brea",
      },
    ],
  },
  {
    id: "ferrymans-fare",
    part: "people",
    t: "Who has to pay the ferryman",
    opens: /It’s one loaf to cross/i,
    real: "The Instruction of Amenemope, from about 1100 BC, has advice about ferries. Don’t stop people from crossing if there’s room in your boat. If you’re given an oar, then row. Take the fare from somebody who has it, and let somebody who has nothing cross for nothing.",
    made: "The ferryman, the old woman, and the price of a loaf.",
    from: [
      { t: "The Instruction of Amenemope, chapter 29", u: "https://www.sofiatopia.org/maat/amen_em_apt.htm" },
    ],
  },
  {
    id: "son-on-the-boats",
    part: "people",
    t: "The son who went off to the boats",
    opens: /He’s written to all of the harbours/i,
    real: "Around 1250 BC a man called Menna, who drew for the royal tombs at Thebes, wrote a long letter to his son on a piece of broken stone. His son had gone off to join a ship, and he wouldn’t listen to anything that he was told.",
    guess: "It’s written so well that some people think that it was also copied out as a lesson.",
    made: "The rower, and his three reasons.",
    from: [
      {
        t: "The Egyptian History Podcast, “The Lost Son”",
        u: "https://www.egyptianhistorypodcast.com/mini-episode-the-lost-son-a-lament/",
      },
    ],
  },
  {
    id: "no-rudder",
    part: "book",
    t: "A boat with no rudder",
    opens: /he hasn’t got a rudder/i,
    real: "The story of Sinuhe is from about 1900 BC. He overheard that the pharaoh was dead, and he was so frightened that he ran away. He hid in the bushes, and he crossed the river in the evening in a boat with no rudder, carried by the wind. He stayed abroad until he was old, and even then he couldn’t explain why he’d run.",
    made: "The man who says that he’s fishing, and what he’d heard.",
    from: [
      {
        t: "Adolf Erman, “The Literature of the Ancient Egyptians”, 1927, pages 16 and 17",
        u: "https://archive.org/details/in.ernet.dli.2015.532519",
      },
    ],
  },
  {
    id: "red-days",
    part: "gods",
    t: "The red days",
    opens: /It’s in the calendar, in red/i,
    real: "The Egyptians kept calendars that marked every day as good or bad. Many days were split into three parts. The bad ones were written in red, and on some of them it was forbidden to set out on a journey.",
    guess: "We don’t know how many people really stayed at home on those days.",
    made: "The pilot, and why he didn’t want to sail.",
    from: [
      {
        t: "St Petersburg University, on the calendars of lucky and unlucky days",
        u: "https://anefest.spbu.ru/en/articles/ancient-minor-asia/141-calendar-of-lucky-and-unlucky-days-egypt.html",
      },
    ],
  },
  {
    id: "words-for-a-crocodile",
    part: "gods",
    t: "Words for a crocodile",
    opens: /say the words that make it blind/i,
    real: "On the walls of tombs from about 2350 BC, cattle swim across the water with a crocodile below them. The herdsmen in the boats point a finger at it, and the words beside them are a spell to keep it away and make it blind.",
    made: "The old man, and the mistake in his words.",
    from: [
      {
        t: "Nigel Strudwick, “Texts from the Pyramid Age”, no. 302",
        u: "https://www.sbl-site.org/wp-content/uploads/2024/11/StrudwickPyramid.pdf",
      },
    ],
  },
  {
    id: "bringing-him-home",
    part: "people",
    t: "Bringing his father home",
    opens: /rowing against the wind with a coffin/i,
    real: "Around 2250 BC an official called Sabni heard that his father had died on a journey in Nubia. He went to fetch him, with a hundred donkeys carrying oil, honey and cloth as gifts for the people there. He made a coffin for him, and brought him home to Aswan, and buried him. It’s written on the wall of the tomb that they share.",
    made: "The man in the boat, and rowing beside him.",
    from: [
      {
        t: "Nigel Strudwick, “Texts from the Pyramid Age”, no. 243",
        u: "https://www.sbl-site.org/wp-content/uploads/2024/11/StrudwickPyramid.pdf",
      },
    ],
  },
  {
    id: "adopting-an-heir",
    part: "people",
    t: "Adopting somebody to come after you",
    opens: /stable master/i,
    real: "A papyrus from the time of Ramesses XI, who is your father when this game begins, tells of a stable master named Nebnefer and his wife, who had no children. He adopted her as his own daughter in front of witnesses, so that everything would go to her. Later the two of them bought a servant girl, who had three children. The wife brought them up, set them free, and made them her heirs, together with her own younger brother, who had married the eldest. The papyrus is in the Ashmolean Museum in Oxford.",
    guess:
      "The papyrus doesn’t say who the father of the three children was. Many people think that it was Nebnefer, and that this is why his wife went to so much trouble for them.",
    made: "We don’t know of a pharaoh who took in a child from the streets like this. The children whom you can meet, and what they say, are ours.",
    from: [
      {
        t: "Encyclopedia.com, “Nanefer (Rennefer)”",
        u: "https://www.encyclopedia.com/history/news-wires-white-papers-and-books/nanefer-rennefer",
      },
    ],
  },
  {
    id: "ruling-alone",
    part: "people",
    t: "The woman who ruled alone",
    opens: /whose name was Tausret/i,
    real: "More than a hundred years before this game begins, Tausret was the wife of a pharaoh. After him came a boy named Siptah, and she ruled for him. When he died she took the throne herself, and ruled alone for somewhere between one and three years. The next pharaoh was a man named Setnakhte. He used her tomb in the Valley of the Kings for himself, and put his own pictures over hers.",
    guess:
      "Siptah was probably her stepson. Setnakhte probably took the throne from her in a war between Egyptians, because he did so much to make people forget her.",
    made: "A wife who kills her husband and sits down in his chair. We don’t know of one who did.",
    from: [wiki("Tausret", "Twosret"), wiki("KV14")],
  },
];
