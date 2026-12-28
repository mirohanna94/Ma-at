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
};

export const roomPictures = () => [...new Set(Object.values(ROOM_WALLS))].map((name) => "rooms/" + name);
