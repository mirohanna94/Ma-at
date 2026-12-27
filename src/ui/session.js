// Whether the game is busy showing something, so that buttons wait.

export let busy = true;

export function setBusy(value) {
  busy = value;
  return value;
}
