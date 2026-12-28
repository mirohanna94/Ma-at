// The pictures of the palace rooms, in public/rooms/: outside her door, her prayer, her room, and her room by moonlight.
const ROOMS = ["door", "pray", "room", "dark"];

export const roomPictures = (shape) => ROOMS.map((room) => `rooms/${room}-${shape}`);
