// The scribe writes about the pharaoh, not to them. News on the screen says "Your oath is kept." The book says
// "His oath is kept."

export function inScribesWords(text, woman) {
  const [he, him, his] = woman ? ["she", "her", "her"] : ["he", "him", "his"];
  const like = (old, word) => (/^[A-Z]/.test(old) ? word[0].toUpperCase() + word.slice(1) : word);
  return text
    .replace(/\b(you)(?: are|’re)\b/gi, (all, you) => like(you, he) + " is")
    .replace(/\b(you)(?: have|’ve)\b/gi, (all, you) => like(you, he) + " has")
    .replace(/\b(you) do\b/gi, (all, you) => like(you, he) + " does")
    .replace(/\byourself\b/gi, (old) => like(old, him + "self"))
    .replace(/\byours\b/gi, (old) => like(old, woman ? "hers" : "his"))
    .replace(/\byour\b/gi, (old) => like(old, his))
    .replace(/\bYou\b/g, like("Y", he))
    .replace(/\b(and|because|before|if|than|that|until|what|when|while) you(?= [a-z]|’)/g, "$1 " + he)
    .replace(/\byou\b/g, him);
}
