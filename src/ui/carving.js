// Draws letters as if they were cut into stone and painted.

const carvingCache = new Map();

function blurRow(grid, width, height) {
  const longest = Math.max(width, height);
  const numbers = new Int32Array(longest);
  const numbers2 = new Float32Array(longest + 1);
  const numbers3 = new Float32Array(longest);
  const numbers4 = new Float32Array(width * height);
  const runLine = (read, write, length) => {
    let last = 0;
    for (let i = 0; i < length; i++) {
      numbers3[i] = read(i);
    }
    numbers[0] = 0;
    numbers2[0] = -1e9;
    numbers2[1] = 1e9;
    for (let i = 1; i < length; i++) {
      let y;
      do {
        const previous = numbers[last];
        y = (numbers3[i] + i * i - numbers3[previous] - previous * previous) / (2 * i - 2 * previous);
      } while (y <= numbers2[last] && --last >= 0);
      last++;
      numbers[last] = i;
      numbers2[last] = y;
      numbers2[last + 1] = 1e9;
    }
    last = 0;
    for (let i = 0; i < length; i++) {
      while (numbers2[last + 1] < i) {
        last++;
      }
      const y = i - numbers[last];
      write(i, y * y + numbers3[numbers[last]]);
    }
  };
  for (let i = 0; i < width; i++) {
    runLine(
      (row) => grid[row * width + i],
      (bound, row) => {
        numbers4[bound * width + i] = row;
      },
      height,
    );
  }
  for (let i = 0; i < height; i++) {
    const value = numbers4.slice(i * width, i * width + width);
    runLine(
      (line) => value[line],
      (col, value2) => {
        numbers4[i * width + col] = Math.sqrt(value2);
      },
      width,
    );
  }
  return numbers4;
}

function noiseAt(x, y) {
  const wave = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return wave - Math.floor(wave);
}

function smoothNoise(x, y) {
  const xWhole = Math.floor(x);
  const yWhole = Math.floor(y);
  const xPart = x - xWhole;
  const yPart = y - yWhole;
  const xEase = xPart * xPart * (3 - 2 * xPart);
  const yEase = yPart * yPart * (3 - 2 * yPart);
  return (
    (noiseAt(xWhole, yWhole) * (1 - xEase) + noiseAt(xWhole + 1, yWhole) * xEase) * (1 - yEase) +
    (noiseAt(xWhole, yWhole + 1) * (1 - xEase) + noiseAt(xWhole + 1, yWhole + 1) * xEase) * yEase
  );
}

function makeCarvingCanvas(text, font, size, weight, style, stroke = 0, angle = 0) {
  const scale = Math.min(3, Math.max(2, devicePixelRatio || 1));
  const cacheKey = [text, font, size.toFixed(1), weight, style, angle].join();
  if (carvingCache.has(cacheKey)) {
    return carvingCache.get(cacheKey);
  }
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d", {
    willReadFrequently: true,
  });
  const sizedFont = font.replace("$", size * scale + "px");
  pen.font = sizedFont;
  const measure = pen.measureText(text);
  const margin = Math.ceil(size * scale * 0.16);
  const y = Math.ceil(measure.fontBoundingBoxAscent);
  const below = Math.ceil(measure.fontBoundingBoxDescent);
  const width = (canvas.width = Math.ceil(measure.width) + margin * 2);
  const height = (canvas.height = y + below + margin * 2);
  pen.font = sizedFont;
  pen.fillText(text, margin, margin + y);
  if (stroke) {
    pen.lineWidth = size * scale * stroke;
    pen.lineJoin = "round";
    pen.strokeText(text, margin, margin + y);
  }
  carve(
    pen,
    width,
    height,
    scale,
    size * scale * 0.075,
    Math.max(1.5 * scale, size * scale * 0.034),
    text.codePointAt(0),
    weight,
    style,
    angle,
  );
  const result = {
    c: canvas,
    w: width / scale,
    h: height / scale,
    pad: margin / scale,
    adv: measure.width / scale,
    up: y / scale,
    dn: below / scale,
  };
  carvingCache.set(cacheKey, result);
  return result;
}

function carve(pen, width, height, scale, depthLimit, lightReach, paintSeed, paint, strength, raised, wash) {
  const pixels = pen.getImageData(0, 0, width, height);
  const data = pixels.data;
  const numbers = new Float32Array(width * height);
  const numbers2 = new Float32Array(width * height);
  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
      const at = i * width + j;
      numbers[at] = data[at * 4 + 3] / 255;
      numbers2[at] =
        numbers[at] > 0.42 + 0.5 * (smoothNoise(j / scale / 2.2 + paintSeed, i / scale / 2.2) - 0.5)
          ? 1e8
          : 0;
    }
  }
  const distanceIn = blurRow(numbers2, width, height);
  const numbers3 = new Float32Array(width * height);
  const sample = (grid, px, py) =>
    px < 0 || py < 0 || px >= width || py >= height ? 0 : grid[py * width + px];
  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
      const at = i * width + j;
      const depth = Math.min(distanceIn[at], depthLimit);
      numbers3[at] =
        -(depth - (depth * depth) / (depthLimit * 4)) +
        (distanceIn[at] > 0 ? 0.32 * scale * (smoothNoise((j / scale) * 0.9, (i / scale) * 0.9) - 0.5) : 0);
    }
  }
  const smooth = (grid) => {
    const numbers4 = new Float32Array(width * height);
    for (let i = 1; i < height - 1; i++) {
      for (let j = 1; j < width - 1; j++) {
        const at = i * width + j;
        numbers4[at] =
          (grid[at] * 4 +
            (grid[at - 1] + grid[at + 1] + grid[at - width] + grid[at + width]) * 2 +
            grid[at - width - 1] +
            grid[at - width + 1] +
            grid[at + width - 1] +
            grid[at + width + 1]) /
          16;
      }
    }
    return numbers4;
  };
  const softened = smooth(smooth(numbers3));
  let numbers4 = new Float32Array(width * height);
  for (let i = 0; i < width * height; i++) {
    numbers4[i] = distanceIn[i] > 0 ? 1 : 0;
  }
  numbers4 = smooth(smooth(numbers4));
  numbers3.set(softened);
  for (let i = 0; i < height; i++) {
    for (let j = 0; j < width; j++) {
      const at = i * width + j;
      const pixel = at * 4;
      let red = 0;
      let green = 0;
      let blue = 0;
      let alpha = 0;
      if (distanceIn[at] > 0) {
        const slopeX = (sample(numbers3, j + 1, i) - sample(numbers3, j - 1, i)) * 0.62;
        const slopeY = (sample(numbers3, j, i + 1) - sample(numbers3, j, i - 1)) * 0.62;
        let light =
          (slopeX * 0.52 + slopeY * 0.66 + 0.62) / Math.sqrt(slopeX * slopeX + slopeY * slopeY + 1) / 0.62;
        let shade = 0;
        for (let k = 1; k <= 3; k++) {
          shade +=
            (1 -
              sample(
                numbers4,
                Math.round(j - ((lightReach * k) / 3) * 0.62),
                Math.round(i - ((lightReach * k) / 3) * 0.78),
              )) /
            3;
        }
        light -= shade * 0.42;
        light = Math.max(0.16, Math.min(1.5, light));
        const glow = Math.max(
          0,
          Math.min(
            1,
            strength *
              (1.12 -
                0.75 * Math.max(0, smoothNoise(j / scale / 7 + 3, i / scale / 7) - 0.42) * 2 -
                0.35 * smoothNoise(j / scale / 1.6, i / scale / 1.6)),
          ),
        );
        const dark = light < 1;
        const amount = dark ? (1 - light) * (raised ? 0.34 : 0.86) : (light - 1) * 0.85;
        const tint = dark ? [38, 17, 6] : [255, 240, 205];
        alpha = amount + glow * (1 - amount);
        red = (tint[0] * amount + paint[0] * glow * (1 - amount)) / alpha;
        green = (tint[1] * amount + paint[1] * glow * (1 - amount)) / alpha;
        blue = (tint[2] * amount + paint[2] * glow * (1 - amount)) / alpha;
      } else {
        const reach = scale * 0.9;
        let nearest = 0;
        let edgeGap = 0;
        for (let k = 1; k <= 2; k++) {
          nearest +=
            0.5 * sample(numbers4, Math.round(j - reach * k * 0.62), Math.round(i - reach * k * 0.78));
          edgeGap +=
            0.5 * sample(numbers4, Math.round(j + reach * k * 0.62), Math.round(i + reach * k * 0.78));
        }
        if (nearest > edgeGap) {
          red = 255;
          green = 241;
          blue = 208;
          alpha = 0.62 * nearest;
        } else if (edgeGap) {
          red = 70;
          green = 34;
          blue = 12;
          alpha = 0.26 * edgeGap;
        }
        if (wash && wash.a[at]) {
          const washX = j / scale;
          const washY = i / scale;
          const washAmount =
            (wash.a[at] / 255) *
            Math.max(
              0.12,
              Math.min(
                0.93,
                1.04 -
                  3.2 *
                    wash.edge(j, i) *
                    Math.max(
                      0,
                      0.6 * smoothNoise(washX / 9 + 5, washY / 7) +
                        0.4 * smoothNoise(washX / 3.1, washY / 2.7) -
                        0.5,
                    ) -
                  0.2 * smoothNoise(washX / 1.5, washY / 1.5) -
                  0.12 * smoothNoise(washX / 26, washY / 8),
              ),
            );
          const washShade = 1 - 0.34 * Math.max(0, 1 - wash.top(j, i) / (7 * scale));
          const mixed = alpha + washAmount * (1 - alpha);
          red = (red * alpha + wash.rgb[0] * washShade * washAmount * (1 - alpha)) / mixed;
          green = (green * alpha + wash.rgb[1] * washShade * washAmount * (1 - alpha)) / mixed;
          blue = (blue * alpha + wash.rgb[2] * washShade * washAmount * (1 - alpha)) / mixed;
          alpha = mixed;
        }
      }
      data[pixel] = red;
      data[pixel + 1] = green;
      data[pixel + 2] = blue;
      data[pixel + 3] = alpha * 255 * (distanceIn[at] > 0 ? Math.min(1, 0.35 + numbers4[at]) : 1);
    }
  }
  pen.putImageData(pixels, 0, 0);
}

export function carveText(element, options) {
  const style = getComputedStyle(element);
  const fontSize = parseFloat(style.fontSize);
  const textContent = options.ch || element.textContent;
  if (!textContent.trim() || !fontSize) {
    return;
  }
  const size = makeCarvingCanvas(
    textContent,
    `${style.fontWeight} $ ${style.fontFamily}`,
    fontSize,
    options.rgb,
    options.keep,
    options.fat,
    options.lit,
  );
  const canvas = document.createElement("canvas");
  canvas.width = size.c.width;
  canvas.height = size.c.height;
  canvas.getContext("2d").drawImage(size.c, 0, 0);
  canvas.className = "chz";
  const lineHeight = parseFloat(style.lineHeight) || fontSize;
  canvas.style.cssText =
    `width:${size.w}px;height:${size.h}px;top:${(lineHeight - size.up - size.dn) / 2 - size.pad}px;` +
    (options.mid ? `left:50%;margin-left:${-size.w / 2}px` : `left:${-size.pad}px`);
  element.querySelectorAll(".chz").forEach((item) => item.remove());
  element.append(canvas);
}

export function carveRing(element, options) {
  const offsetWidth = element.offsetWidth;
  const offsetHeight = element.offsetHeight;
  if (!offsetWidth || !offsetHeight) {
    return;
  }
  const scale = Math.min(3, Math.max(2, devicePixelRatio || 1));
  const margin = 16;
  const cacheKey = "ring" + [offsetWidth, offsetHeight, options.rgb, options.wash].join();
  let cached = carvingCache.get(cacheKey);
  if (!cached) {
    const canvas = document.createElement("canvas");
    const width = (canvas.width = (offsetWidth + margin * 2) * scale);
    const height = (canvas.height = (offsetHeight + margin * 2) * scale);
    const pen = canvas.getContext("2d", {
      willReadFrequently: true,
    });
    const y = Math.min(6.5, offsetHeight * 0.115);
    const trace = (inset) => {
      pen.beginPath();
      pen.roundRect(
        margin + inset,
        margin + inset,
        offsetWidth - inset * 2,
        offsetHeight - inset * 2,
        Math.min(30, offsetHeight / 2) - inset,
      );
    };
    pen.scale(scale, scale);
    let wash = null;
    if (options.wash) {
      trace(y);
      pen.fill();
      const data = pen.getImageData(0, 0, width, height).data;
      const bytes = new Uint8Array(width * height);
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] = data[i * 4 + 3];
      }
      pen.clearRect(0, 0, offsetWidth + margin * 2, offsetHeight + margin * 2);
      wash = {
        a: bytes,
        rgb: options.wash,
        top: (px, py) => py - (margin + y) * scale,
        edge: (px, py) => {
          const across = Math.abs(py / scale - margin - offsetHeight / 2) / (offsetHeight / 2 - y);
          const along =
            Math.max(
              0,
              Math.abs(px / scale - margin - offsetWidth / 2) - (offsetWidth / 2 - offsetHeight * 0.75),
            ) /
            (offsetHeight * 0.6);
          const edge = Math.max(across, along);
          return Math.max(0, Math.min(1, (edge - 0.5) / 0.42));
        },
      };
    }
    trace(y / 2);
    pen.lineWidth = y;
    pen.stroke();
    pen.beginPath();
    pen.roundRect(margin + offsetWidth + 3, margin - 6, y + 0.6, offsetHeight + 12, 2.5);
    pen.fill();
    carve(
      pen,
      width,
      height,
      scale,
      y * scale * 0.5,
      2.2 * scale,
      offsetWidth,
      options.rgb,
      options.keep,
      0,
      wash,
    );
    carvingCache.set(
      cacheKey,
      (cached = {
        c: canvas,
      }),
    );
  }
  const canvas = document.createElement("canvas");
  canvas.width = cached.c.width;
  canvas.height = cached.c.height;
  canvas.getContext("2d").drawImage(cached.c, 0, 0);
  canvas.className = "rgz";
  const style = getComputedStyle(element);
  canvas.style.cssText = `left:${-margin - parseFloat(style.borderLeftWidth)}px;top:${-margin - parseFloat(style.borderTopWidth)}px;width:${offsetWidth + margin * 2}px;height:${offsetHeight + margin * 2}px`;
  element.querySelectorAll(".rgz").forEach((item) => item.remove());
  element.prepend(canvas);
}
