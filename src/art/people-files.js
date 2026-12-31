// The files the people are made from. Only the built game can read them, so tests never load this one.
import marks from "../assets/people/marks.webp";
import moves from "../assets/people/moves.bin";
import movesList from "../assets/people/moves.json";
import shapes from "../assets/people/shapes.bin";
import shapesList from "../assets/people/shapes.json";
import skin from "../assets/people/skin.webp";
import temple from "../assets/temple/ptah-temple.webp";

export const peopleFiles = { marks, moves, movesList, shapes, shapesList, skin };
// The carvings on the temple of Ptah (tools/carve-walls/ptah_temple.py).
export const templePicture = temple;
