// The files the people are made from. Only the built game can read them, so tests never load this one.
import marks from "../assets/people/marks.webp";
import moves from "../assets/people/moves.bin";
import movesList from "../assets/people/moves.json";
import shapes from "../assets/people/shapes.bin";
import shapesList from "../assets/people/shapes.json";
import skin from "../assets/people/skin.webp";
import ptah from "../assets/temple/ptah-temple.webp";
import thoth from "../assets/temple/thoth-temple.webp";

export const peopleFiles = { marks, moves, movesList, shapes, shapesList, skin };
// The carvings on the temples of Ptah and of Thoth (tools/carve-walls/ptah_temple.py and thoth_temple.py).
export const templePictures = { ptah, thoth };
