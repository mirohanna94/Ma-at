// The filter that makes a drawn face look cut into stone: light from the top left on every edge, a shadow just inside the
// outline and a lit rim at the bottom right. It only moves and blurs shapes, so it looks the same on every screen.
export const CARVE = "carve";

const FILTER = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<filter id="${CARVE}" filterUnits="userSpaceOnUse" x="-4" y="-8" width="130" height="138" color-interpolation-filters="sRGB">
<feColorMatrix in="SourceGraphic" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .35 .5 .12 .3 0"/>
<feGaussianBlur stdDeviation=".5" result="height"/>
<feOffset in="height" dx="1" dy="1.2" result="moved"/>
<feComposite in="height" in2="moved" operator="arithmetic" k2="1.1" k3="-1.1" result="risen"/>
<feComposite in="moved" in2="height" operator="arithmetic" k2="1.1" k3="-1.1" result="fallen"/>
<feFlood flood-color="#fff3d6"/><feComposite in2="fallen" operator="in" result="light"/>
<feFlood flood-color="#1c0b03"/><feComposite in2="risen" operator="in" result="dark"/>
<feColorMatrix in="SourceAlpha" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1 1"/>
<feOffset dx="1.9" dy="2.3"/><feGaussianBlur stdDeviation="1.1" result="outside"/>
<feFlood flood-color="#1c0b03" flood-opacity=".65"/><feComposite in2="outside" operator="in" result="shadow"/>
<feMerge result="cut"><feMergeNode in="SourceGraphic"/><feMergeNode in="light"/><feMergeNode in="dark"/><feMergeNode in="shadow"/></feMerge>
<feComposite in="cut" in2="SourceAlpha" operator="in" result="face"/>
<feOffset in="SourceAlpha" dx="1" dy="1" result="lower"/>
<feFlood flood-color="#fff0cf" flood-opacity=".6"/><feComposite in2="lower" operator="in" result="rim"/>
<feMerge><feMergeNode in="rim"/><feMergeNode in="face"/></feMerge>
</filter></svg>`;

export function addCarving() {
  if (!document.getElementById(CARVE)) {
    document.body.insertAdjacentHTML("afterbegin", FILTER);
  }
}
