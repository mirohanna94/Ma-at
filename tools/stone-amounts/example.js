// Shows the amounts on a stone outside the game, with a made-up question. Build it with:
//   npx esbuild tools/stone-amounts/example.js --bundle --outfile=<folder>/example.js --loader:.webp=dataurl --loader:.woff2=dataurl
// and open a page with <link rel="stylesheet" href="example.css"><div id="stone"></div><script src="example.js"></script>
import "../../src/page/style.css";
import { make } from "../../src/lib/dom.js";
import { makeStone } from "../../src/ui/big-stone.js";
import { amountsOnStone } from "../../src/ui/stone-amounts.js";

const stone = document.getElementById("stone");
stone.style.cssText =
  "width:min(520px,94vw);margin:24px auto;padding:22px 28px;background:#f0c78b;clip-path:var(--chipped)";
const amounts = { villages: 4, priests: 3, soldiers: 2, palace: 0 };
const left = make("p");
const list = amountsOnStone({
  rows: [
    { key: "villages", name: "The villages" },
    { key: "priests", name: "The gods’ tables" },
    { key: "soldiers", name: "The soldiers and builders" },
    { key: "palace", name: "The palace" },
  ].map((row) => ({ ...row, hint: (amount) => (amount ? `Goes without ${amount}00 sacks` : "") })),
  amounts,
  total: 9,
  changed: (rest) => (left.textContent = rest ? `${rest}00 sacks are still missing` : ""),
});
const done = make("button", "", "So be it");
done.id = "done";
done.onclick = () => {
  list.carve();
  done.remove();
};
stone.append(make("h3", "", "Who goes without?"), list.element, left, done);
makeStone(stone, "#done");
