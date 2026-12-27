// How much of the log has been read.

export let newsSeen = 0;

export function setNewsSeen(value) {
  newsSeen = value;
  return value;
}
