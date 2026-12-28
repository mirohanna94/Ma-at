"""Makes the plain stones behind the faces in the dialogs: grain, granite and alabaster.

They are grey, because the stylesheet gives them their colour, and each one repeats without a seam. Nothing here comes
from a photograph or from generative AI, only from shaped noise.

    python3 tools/carve-walls/stones.py
"""
from pathlib import Path

import numpy as np
from PIL import Image

SIZE = 384
OUT = Path(__file__).resolve().parents[2] / "src/page/images"
rng = np.random.default_rng(1070)
fy = np.fft.fftfreq(SIZE)[:, None] * SIZE
fx = np.fft.fftfreq(SIZE)[None, :] * SIZE


def noise(lowest, highest, stretch=1.0):
    """Noise between two sizes of detail. It is made from whole waves, so its edges meet."""
    far = np.hypot(fx * stretch, fy)
    keep = np.exp(-((far / highest) ** 2)) * (far >= lowest)
    waves = np.fft.fft2(rng.standard_normal((SIZE, SIZE))) * keep
    made = np.fft.ifft2(waves).real
    return made / made.std()


def lit(height, strength):
    """Light from the top left, as on the carved walls."""
    return strength * ((height - np.roll(height, 1, 1)) + (height - np.roll(height, 1, 0)))


def save(name, grey):
    grey = np.clip(grey, 0, 1)
    Image.fromarray((grey * 255).astype("uint8")).save(OUT / f"{name}.webp", quality=62, method=6)


# Smoothed limestone or sandstone: faint clouds, fine grain and a few small pits.
pits = np.clip(noise(6, 22) - 2.1, 0, 0.7)
save("stone-grain", 0.9 + 0.025 * noise(1, 5) + 0.016 * noise(30, 150) - lit(pits, 0.75) - 0.1 * pits)

# Granite: pale and middling crystals packed together, with black flecks between them.
crystals = noise(10, 34)
flecks = noise(14, 46)
granite = 0.8 + 0.055 * np.tanh(3 * crystals) + 0.03 * np.tanh(4 * noise(20, 60)) + 0.02 * noise(1, 4)
save("stone-granite", granite - 0.22 * np.clip(3 * (flecks - 1.05), 0, 1) + 0.018 * noise(50, 160))

# Egyptian alabaster: soft bands that wander across the stone.
down = np.arange(SIZE)[:, None] / SIZE
wander = 0.9 * noise(1, 3)
bands = np.sin(2 * np.pi * 5 * down + wander) + 0.7 * np.sin(2 * np.pi * 13 * down + 2.6 * wander)
veins = np.exp(-((np.sin(np.pi * 9 * down + 1.8 * wander) / 0.1) ** 2))
save("stone-alabaster", 0.88 + 0.045 * bands - 0.07 * veins + 0.012 * noise(1, 8) + 0.012 * noise(40, 150))
