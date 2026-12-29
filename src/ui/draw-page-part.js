// Draws part of the page into a canvas, exactly as it looks on the screen, so that it can be put on something in the 3D world.
// It knows only words, drawings, lines above and under things, and plain colours. `also` can draw more: it is asked about each
// element first, and says "skip" to leave it out, "clip" when it has set the edges for what is inside, or nothing.
import { make } from "../lib/dom.js";

const seeThrough = (colour) => colour === "transparent" || /, 0\)$/.test(colour);

export function drawPagePart(
  part,
  sharpness,
  { frame = part.getBoundingClientRect(), also = () => {} } = {},
) {
  const canvas = make("canvas");
  canvas.width = Math.round(frame.width * sharpness);
  canvas.height = Math.round(frame.height * sharpness);
  const pen = canvas.getContext("2d");
  pen.scale(canvas.width / frame.width, canvas.height / frame.height);
  pen.translate(-frame.left, -frame.top);
  drawInside(pen, part, 1, also);
  return canvas;
}

function drawInside(pen, parent, solid, also) {
  for (const node of parent.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      drawWords(pen, node, solid);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const style = getComputedStyle(node);
      const place = node.getBoundingClientRect();
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        (!place.width && !node.children.length)
      ) {
        continue;
      }
      const opacity = solid * Number(style.opacity);
      pen.globalAlpha = opacity;
      if (node.tagName === "CANVAS") {
        pen.drawImage(node, place.left, place.top, place.width, place.height);
        continue;
      }
      pen.save();
      const answer = also(pen, node, style, place);
      if (answer !== "skip") {
        if (answer !== "clip") {
          drawBehind(pen, node, style, place);
        }
        drawInside(pen, node, opacity, also);
      }
      pen.restore();
    }
  }
}

function drawBehind(pen, node, style, place) {
  if (!seeThrough(style.backgroundColor)) {
    pen.fillStyle = style.backgroundColor;
    pen.beginPath();
    pen.roundRect(place.left, place.top, place.width, place.height, parseFloat(style.borderRadius) || 0);
    pen.fill();
  }
  const glow = style.getPropertyValue("--glow").trim();
  if (glow) {
    pen.save();
    pen.translate(place.left + place.width / 2, place.top + place.height / 2);
    pen.scale(place.width / 2, place.height / 2);
    const light = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, glow);
    light.addColorStop(1, glow.slice(0, 7) + "00");
    pen.fillStyle = light;
    pen.fillRect(-1, -1, 2, 2);
    pen.restore();
  }
  const line = parseFloat(style.borderBottomWidth);
  if (line && style.borderBottomStyle !== "none") {
    pen.fillStyle = style.borderBottomColor;
    pen.fillRect(place.left, place.bottom - line, place.width, line);
    const [, edge] = style.boxShadow.match(/^(rgba?\([^)]+\)) 0px 1px 0px 0px$/) || [];
    if (edge) {
      pen.fillStyle = edge;
      pen.fillRect(place.left, place.bottom, place.width, 1);
    }
  }
}

function drawWords(pen, node, solid) {
  const style = getComputedStyle(node.parentNode);
  if (!node.data.trim() || seeThrough(style.color)) {
    return;
  }
  pen.globalAlpha = solid;
  pen.fillStyle = style.color;
  pen.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(" ");
  if ("letterSpacing" in pen) {
    pen.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  }
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText("x");
  const range = document.createRange();
  for (const word of node.data.matchAll(/\S+/g)) {
    range.setStart(node, word.index);
    range.setEnd(node, word.index + word[0].length);
    const place = range.getBoundingClientRect();
    pen.fillText(word[0], place.left, place.top + (place.height - up - down) / 2 + up);
  }
}
