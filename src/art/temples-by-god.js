// Gods of one kind have the same kind of temple, whatever city they live in. The ids are of the cities that the gods come from.
// A kind has { size: { small, great }, build(stone), before(), adorn(group, size) }: what stands of it, what stands in front of
// it, and its statues and paintings. Each stands on the same ground as the small temple in great-temple.js, with its front at +z.
import { ofJoy } from "./temple-of-joy.js";
import { ofTheSky } from "./temple-of-the-sky.js";
import { ofWriting } from "./temple-of-writing.js";

export const KINDS_OF_TEMPLE = { bub: ofJoy, edf: ofTheSky, hrm: ofWriting };
