// The painted walls of the palace, in public/rooms/, and which one belongs to each place. "dark" is her room at night.
export const ROOM_WALLS = {
  door: "door",
  room: "wall",
  dark: "wall",
  throne: "throne",
  yours: "yours",
  children: "children",
  kitchen: "kitchen",
  garden: "garden",
  second: "second",
  vizier: "vizier",
  general: "general",
  priest: "priest",
  eyes: "eyes",
  shrine: "shrine",
  scrolls: "scrolls",
  guards: "guards",
  empty: "guest",
};

// The wall that belongs to whatever a room of the 3D palace is used for, and how far along a painting the page begins, if the screen is too
// narrow for all of it. That is where the animation in style.css starts.
export const PAINTED_ROOMS = {
  hers: "wall",
  yours: "yours",
  children: "children",
  kitchen: "kitchen",
  garden: "garden",
  second: "second",
  vizier: "vizier",
  general: "general",
  priest: "priest",
  eyes: "eyes",
  shrine: "shrine",
  scrolls: "scrolls",
  guards: "guards",
  empty: "guest",
};
export const BEGINS_AT = {
  garden: 0.48,
  children: 0.32,
  second: 0.32,
  shrine: 0.62,
  eyes: 0.62,
  scrolls: 0.48,
  guards: 0.48,
  vizier: 0.48,
};

export const roomPictures = () => [...new Set(Object.values(ROOM_WALLS))].map((name) => "rooms/" + name);
