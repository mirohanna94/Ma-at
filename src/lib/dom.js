// Small helpers for finding and making things on the page.

export const narrowScreen = matchMedia("(max-width:760px)");

export function byId(id) {
  return document.getElementById(id);
}

export function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text != null) {
    element.textContent = text;
  }
  return element;
}
