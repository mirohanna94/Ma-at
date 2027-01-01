// The files the people are made from. Only the built game can read them, so tests never load this one.
import marks from "../assets/people/marks.webp";
import moves from "../assets/people/moves.bin";
import movesList from "../assets/people/moves.json";
import shapes from "../assets/people/shapes.bin";
import shapesList from "../assets/people/shapes.json";
import skin from "../assets/people/skin.webp";
import bastet from "../assets/temple/bastet-temple.webp";
import horus from "../assets/temple/horus-temple.webp";
import ptah from "../assets/temple/ptah-temple.webp";
import thoth from "../assets/temple/thoth-temple.webp";
import wing from "../assets/temple/wing.webp";

export const peopleFiles = { marks, moves, movesList, shapes, shapesList, skin };
// The carvings on the temples of these gods, made by the files named after them in tools/carve-walls.
export const templePictures = { bastet, horus, ptah, thoth, wing };
