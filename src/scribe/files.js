// Where the pictures and the shapes of the scribe's room are, beside the game's own page.
export const files = "scribe/";
export async function getFile(name) {
  const answer = await fetch(files + name);
  if (!answer.ok) {
    throw new Error(name + " didn’t arrive");
  }
  return answer;
}
