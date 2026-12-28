"""The bull outside her door (Met 557751), as it looked when new. Works at half size.

    python bull.py <folder with 557751.jpg> <picture to write>

The bull and the best flowers are the surviving paint with its losses filled. The yellow ground, the stalks and the outline are
repainted in the colours that survive, black hair is closed into patches where flecks of it are thick, and the eye is redrawn
between its surviving lower lid and brow."""

import sys, cv2, numpy as np

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from fill import fill

w = cv2.resize(cv2.imread(sys.argv[1] + "/557751.jpg"), (2000, 1356), interpolation=cv2.INTER_AREA)
H, W = w.shape[:2]
k = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
rng = np.random.default_rng(3)


def poly(*p):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.array(p, np.int32)], 1)
    return m


blur = lambda m, s: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
lab = cv2.GaussianBlur(cv2.cvtColor(w, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), 0.8)
L, A, B = [lab[..., i] for i in range(3)]
# ---- what is where
body = poly(
    (600, 602),
    (622, 578),
    (655, 560),
    (715, 557),
    (780, 549),
    (830, 551),
    (880, 566),
    (940, 585),
    (1000, 592),
    (1060, 588),
    (1110, 574),
    (1180, 552),
    (1260, 535),
    (1330, 527),
    (1375, 520),
    (1395, 505),
    (1412, 480),
    (1435, 465),
    (1440, 440),
    (1470, 425),
    (1510, 418),
    (1545, 425),
    (1570, 445),
    (1610, 475),
    (1640, 510),
    (1665, 540),
    (1690, 560),
    (1700, 585),
    (1692, 610),
    (1670, 623),
    (1645, 618),
    (1610, 642),
    (1560, 672),
    (1522, 682),
    (1508, 710),
    (1500, 770),
    (1490, 830),
    (1475, 880),
    (1470, 915),
    (1500, 945),
    (1550, 990),
    (1570, 1040),
    (1600, 1095),
    (1645, 1130),
    (1660, 1143),
    (1570, 1143),
    (1563, 1125),
    (1540, 1118),
    (1532, 1100),
    (1545, 1070),
    (1520, 1035),
    (1470, 1005),
    (1400, 972),
    (1340, 970),
    (1285, 955),
    (1270, 965),
    (1262, 1000),
    (1250, 1040),
    (1243, 1100),
    (1245, 1146),
    (1212, 1146),
    (1204, 1130),
    (1204, 1040),
    (1200, 957),
    (1130, 975),
    (1090, 980),
    (1000, 965),
    (938, 942),
    (922, 975),
    (908, 1005),
    (920, 1040),
    (955, 1075),
    (1010, 1100),
    (1040, 1120),
    (1062, 1150),
    (985, 1150),
    (965, 1130),
    (930, 1100),
    (870, 1075),
    (853, 1050),
    (850, 1000),
    (820, 975),
    (790, 970),
    (710, 1000),
    (660, 1035),
    (625, 1080),
    (612, 1100),
    (590, 1090),
    (590, 1030),
    (600, 995),
    (655, 985),
    (680, 965),
    (660, 930),
    (640, 900),
    (625, 850),
    (628, 780),
    (635, 690),
    (650, 625),
    (615, 625),
)
tail = poly(
    (585, 605),
    (622, 605),
    (612, 680),
    (608, 760),
    (606, 850),
    (590, 930),
    (575, 1000),
    (555, 1060),
    (540, 1092),
    (525, 1070),
    (533, 1010),
    (550, 930),
    (585, 860),
    (596, 780),
    (590, 690),
)
horns = poly(
    (1200, 277),
    (1245, 287),
    (1300, 325),
    (1340, 385),
    (1380, 425),
    (1445, 438),
    (1440, 474),
    (1400, 474),
    (1355, 450),
    (1325, 400),
    (1280, 335),
    (1245, 303),
) | poly(
    (1505, 420),
    (1540, 390),
    (1560, 340),
    (1580, 285),
    (1610, 250),
    (1650, 228),
    (1705, 224),
    (1705, 230),
    (1655, 240),
    (1615, 270),
    (1595, 310),
    (1585, 370),
    (1575, 415),
    (1555, 440),
)
ear = poly((1343, 485), (1372, 482), (1405, 505), (1378, 522), (1355, 505))
bull = body | tail | horns | ear
plants = poly(
    (60, 340),
    (190, 250),
    (410, 250),
    (560, 250),
    (660, 330),
    (660, 400),
    (740, 490),
    (640, 590),
    (560, 700),
    (560, 1000),
    (530, 1140),
    (190, 1140),
    (60, 900),
)
ghosts = poly((850, 230), (1130, 230), (1130, 590), (850, 590))
X0, X1, Y0, Y1 = 66, 1838, 136, 1176
FOOT = 1144


def stage_background():
    """The wall behind: every loss, crack, pale patch and sketch line is filled from whole yellow ground at the same height."""
    good = ((B > 149) & (A < 140) & (L > 140)).astype(np.uint8)
    good = cv2.erode(cv2.morphologyEx(good, cv2.MORPH_OPEN, k(5)), k(5))
    fine = np.abs(cv2.GaussianBlur(L, (0, 0), 1) - cv2.GaussianBlur(L, (0, 0), 9))
    good[fine > 9] = 0
    hole = 1 - good
    hole = cv2.dilate(cv2.morphologyEx(hole, cv2.MORPH_OPEN, k(3)), k(5))
    hole |= cv2.dilate(bull, k(13)) | plants
    hole[FOOT - 4 :] = 1
    hole[:, :235] = 1
    hole[:, 1800:] = 1
    hole[:175] = 1
    hole[ghosts > 0] &= ((A[ghosts > 0] > 145) | (L[ghosts > 0] < 118) | (A[ghosts > 0] - B[ghosts > 0] > -14)).astype(
        np.uint8
    )
    return hole


def ground():
    """The yellow ground: the colours that survive at each height, laid evenly, with brush marks taken from a whole stretch."""
    hole = stage_background()
    f = w.astype(np.float32)
    ys = np.arange(H)
    have = [(y, np.median(f[y][hole[y] == 0], 0)) for y in range(180, 1130) if (hole[y] == 0).sum() > 150]
    yy = np.array([a for a, _ in have])
    cc = np.array([c for _, c in have])
    line = np.stack([np.polyval(np.polyfit(yy, cc[:, i], 2), np.clip(ys, 180, 1130)) for i in range(3)], 1)
    line = 0.6 * line + 0.4 * np.array([98, 160, 204])  # leans to the least faded yellow, which survives along the top
    out = np.repeat(line[:, None], W, 1).astype(np.float32)
    t = sum(
        cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), sigmaX=a, sigmaY=b) * np.sqrt(a * b) * g
        for a, b, g in ((1.2, 30, 3.2), (5, 60, 4.5), (40, 7, 2.5))
    )[..., None] * np.array([1.1, 1, 0.9])
    n = cv2.resize(rng.normal(0, 1, (H // 90, W // 40)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    return np.clip(out + t + n[..., None] * 3, 0, 255)


def fix(name, area, bad, avoid, reach=None, pad=6, levels=4):
    """Fills `bad` inside `area` from the good paint around it."""
    ys, xs = np.nonzero(area)
    y0, y1, x0, x1 = max(0, ys.min() - pad), ys.max() + pad, max(0, xs.min() - pad), xs.max() + pad
    c = (slice(y0, y1), slice(x0, x1))
    out = w.copy()
    out[c] = fill(
        w[c], ((bad > 0) & (area > 0)).astype(np.uint8)[c], avoid[c], reach and np.full(y1 - y0, reach), levels=levels
    )
    return out


HAIR = np.array([58, 55, 57], np.float32)


def coat():
    """Brown and white hide. Where black hair survives in thick flecks it is closed into the patch it came from."""
    white = poly(
        (640, 625),
        (700, 602),
        (745, 612),
        (775, 660),
        (820, 690),
        (905, 697),
        (960, 745),
        (1000, 790),
        (1060, 797),
        (1150, 782),
        (1190, 825),
        (1230, 895),
        (1200, 912),
        (1204, 952),
        (1130, 970),
        (1090, 975),
        (1000, 960),
        (940, 938),
        (948, 860),
        (930, 770),
        (900, 733),
        (860, 735),
        (850, 760),
        (870, 830),
        (880, 870),
        (850, 930),
        (822, 890),
        (800, 820),
        (765, 730),
        (740, 660),
        (700, 615),
        (660, 622),
        (655, 700),
        (650, 800),
        (690, 890),
        (760, 945),
        (760, 990),
        (680, 975),
        (655, 930),
        (622, 850),
        (630, 700),
    )
    head = poly(
        (1497, 500),
        (1530, 478),
        (1575, 500),
        (1596, 520),
        (1597, 565),
        (1590, 590),
        (1610, 593),
        (1650, 590),
        (1520, 680),
        (1458, 665),
        (1450, 640),
        (1475, 600),
        (1483, 540),
    )
    blaze = poly(
        (1295, 668),
        (1330, 680),
        (1405, 665),
        (1375, 700),
        (1370, 740),
        (1390, 800),
        (1375, 810),
        (1350, 760),
        (1345, 725),
        (1310, 690),
    )
    throat = poly(
        (1690, 560),
        (1702, 585),
        (1690, 625),
        (1645, 622),
        (1560, 674),
        (1515, 690),
        (1500, 770),
        (1475, 890),
        (1430, 955),
        (1400, 972),
        (1340, 970),
        (1280, 952),
        (1340, 940),
        (1400, 920),
        (1430, 880),
        (1450, 800),
        (1465, 700),
        (1510, 655),
        (1600, 605),
        (1650, 585),
    )
    dark = ((L < 92) & (body > 0)).astype(np.uint8)
    legs = poly((1400, 972), (1470, 960), (1500, 930), (1700, 1200), (1500, 1200)) | poly(
        (850, 1000), (925, 1000), (1080, 1160), (900, 1160)
    )
    hide = body & (1 - white) & (1 - head) & (1 - throat) & (1 - blaze)
    edge = cv2.dilate(1 - body, k(17)) & body
    pale = ((L > 150) & (hide > 0)).astype(np.uint8)
    crack = (cv2.morphologyEx(L, cv2.MORPH_BLACKHAT, k(7)) > 14).astype(np.uint8)
    dens = blur(dark * hide, 17) / np.maximum(blur(hide, 17), 0.05)
    bad = cv2.dilate((dark | pale | crack) & hide, k(7)) & hide & (1 - legs)
    out = fix("hide", hide, bad, 1 - hide, None, levels=5)
    rag = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 9)
    rag *= 0.05 / rag.std()
    patch = ((dens + rag > 0.17) & (hide > 0) & (legs == 0)).astype(np.uint8)
    patch = cv2.morphologyEx(cv2.morphologyEx(patch, cv2.MORPH_CLOSE, k(21)), cv2.MORPH_OPEN, k(13))
    keep = (dark > 0) & (cv2.dilate(edge, k(3)) > 0)
    s_ = (
        (cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), sigmaX=1.3, sigmaY=9) * 9)
        + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7) * 18
    )[..., None]
    hair = np.clip(HAIR + s_ * 3, 0, 255)
    bristle = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), sigmaX=1.1, sigmaY=5)
    bristle /= bristle.std()
    hairy = lambda q: cv2.GaussianBlur(
        np.clip((blur(q, 3) - 0.5 + bristle * 0.13) * 5 + 0.5, 0, 1).astype(np.float32), (0, 0), 0.6
    )
    m = hairy(patch) * hide
    m = np.maximum(m, cv2.GaussianBlur((keep * hide).astype(np.float32), (0, 0), 0.8))[..., None]
    out = np.where(hide[..., None] > 0, out * (1 - m) + hair * m, w).astype(np.float32)
    # the belly patches, worn in the middle, closed
    spots = np.zeros((H, W), np.uint8)
    for x, y, a, b, t in (
        (820, 765, 21, 31, 0),
        (965, 805, 15, 19, -15),
        (960, 875, 13, 17, -15),
        (1030, 855, 37, 45, 0),
        (1108, 852, 41, 50, 15),
        (1182, 860, 13, 25, -20),
    ):
        cv2.ellipse(spots, (x, y), (a, b), t, 0, 360, 1, -1)
    spots = (blur(spots, 3) + rag * 2.2 > 0.5).astype(np.uint8) & white
    ms = (hairy(spots) * white)[..., None]
    white_ = cv2.dilate(spots, k(15)) & (1 - spots) & white
    worn = ms * np.clip((blur(L, 1)[..., None] - 75) / 20, 0, 1)
    out = out * (1 - worn) + hair * worn
    # specks of loss on white, blue and head
    for area, lo in ((white & (1 - cv2.erode(spots, k(3))), 150), (throat, 118), (blaze, 150)):
        inner = cv2.erode(area, k(9))
        bad = (
            cv2.dilate(
                ((L < lo) & (inner > 0)).astype(np.uint8)
                | (white_ & (L < 195) & (area is not throat))
                | ((A > 139) & (inner > 0)).astype(np.uint8)
                | (crack & inner),
                k(5),
            )
            & area
        )
        f = fix("w", area, bad, 1 - area, None, levels=4)
        mm = cv2.GaussianBlur(bad.astype(np.float32), (0, 0), 1)[..., None]
        out = out * (1 - mm) + f * mm
    # head: the white cheek with its dark patch, and the horns and ear
    cheek = np.zeros((H, W), np.uint8)
    cv2.ellipse(cheek, (1533, 607), (52, 34), -8, 0, 360, 1, -1)
    oval = np.zeros((H, W), np.uint8)
    cv2.ellipse(oval, (1524, 556), (22, 31), 0, 0, 360, 1, -1)
    face = head & (1 - cheek) & (1 - oval)
    for area, bad in (
        (face, (L < np.percentile(L[face > 0], 50))),
        (horns, ((B > 143) | (A > 137) | (L < 70)) & (cv2.erode(horns, k(7)) > 0)),
        (ear, (L < 165) & (cv2.erode(ear, k(7)) > 0)),
    ):
        bad = cv2.dilate((bad & (area > 0)).astype(np.uint8), k(3 if area is face else 5)) & area
        f = fix("h", area, bad, 1 - area, None, levels=4)
        mm = cv2.GaussianBlur(bad.astype(np.float32), (0, 0), 1)[..., None]
        out = out * (1 - mm) + f * mm
    rough = lambda m: (np.clip(blur(m, 2.5) + rag * 2.6, 0, 1) > 0.5).astype(np.uint8)
    brown = np.median(out[(hide > 0) & (patch == 0)], 0)
    mm = blur(rough(oval), 1)[..., None]
    out = out * (1 - mm) + (brown + s_ * 0.4) * mm
    both = cheek | oval
    mm = blur(rough(cheek), 1)[..., None]
    out = out * (1 - mm) + (brown + s_ * 0.4) * mm
    near = blur(dark * both, 6) / np.maximum(blur(both, 6), 0.05)
    mm = (hairy(((near + rag > 0.42) & (both > 0)).astype(np.uint8)) * both)[..., None]
    out = out * (1 - mm) + hair * mm
    for q in (rough(oval), rough(cheek)):
        rim = cv2.morphologyEx(q, cv2.MORPH_GRADIENT, k(4))
        mm = (blur(rim, 0.9) * np.clip(0.75 + rag * 3, 0.2, 1))[..., None]
        out = out * (1 - mm) + hair * mm

    # the eye: its lower lid and brow survive, so the white and the dark of the eye are set back between them
    def draw(shape, colour, s=0.8):
        m = np.zeros((H, W), np.uint8)
        cv2.fillPoly(m, [(np.array(shape) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
        lay(out, np.array(colour, np.float32), cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), s))

    lid = [(1539, 496), (1547, 486), (1558, 481), (1570, 481), (1582, 486), (1594, 499)]
    low = [(1589, 509), (1578, 517), (1566, 519), (1554, 515), (1545, 507)]
    draw(lid + low, HAIR, 1)
    mid = np.mean(lid + low, 0)
    draw([mid + (np.array(q) - mid) * (0.84, 0.72) + (0, 1.5) for q in lid + low], (190, 212, 222), 1)
    draw([(1567 + 14 * np.cos(a), 499 + 14 * np.sin(a)) for a in np.linspace(0, 6.28, 30)], (44, 48, 62), 1.2)
    draw([(1536, 497)] + lid[1:] + [(1596, 501), (1582, 491), (1570, 487), (1558, 487), (1547, 492)], HAIR, 1)
    draw([(1526, 479), (1540, 470), (1553, 465), (1566, 464), (1566, 467), (1553, 469), (1541, 474)], HAIR, 1)
    ns = np.zeros((H, W), np.uint8)
    cv2.ellipse(ns, (1682, 565), (12, 11), 0, 0, 360, 1, -1)
    lay(out, w.astype(np.float32), blur(ns, 2))
    # the black outline, which survives along the back, belly, chest and legs, carried all the way round
    line = np.zeros((H, W), np.float32)
    wob = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 14)
    wob /= wob.std()
    for area, t, on in (
        (body, 3.4, 1 - cv2.dilate(legs, k(9))),
        (horns, 1.8, 1 - cv2.dilate(body, k(5))),
        (ear, 1.6, 1 - cv2.dilate(body, k(5))),
    ):
        s2 = cv2.GaussianBlur(area.astype(np.float32), (0, 0), 5 if area is body else 2)
        d = np.abs(
            cv2.distanceTransform((s2 > 0.5).astype(np.uint8), cv2.DIST_L2, 5)
            - cv2.distanceTransform((s2 <= 0.5).astype(np.uint8), cv2.DIST_L2, 5)
        )
        line = np.maximum(line, np.clip((t + wob * 0.9) / 1 - d + 0.6, 0, 1) * on * np.clip(0.82 + wob * 0.12, 0.5, 1))
    mm = cv2.GaussianBlur(line, (0, 0), 0.7)[..., None]
    out = out * (1 - mm) + hair * mm
    shoe = poly((1562, 1128), (1580, 1116), (1605, 1113), (1625, 1120), (1662, 1143), (1566, 1143))
    ss = cv2.GaussianBlur(shoe.astype(np.float32), (0, 0), 0.8)
    put(out, w.astype(np.float32), ss, (1570, 1143), (1212, 1145), 0.9)
    hoof = cv2.warpAffine(ss, np.array([[0.9, 0, 1212 - 0.9 * 1570], [0, 0.9, 1145 - 0.9 * 1143]], np.float32), (W, H))
    line = np.maximum(line, hoof)
    return out, np.maximum(bull * 1.0, line)


# ---- the papyrus clump
FL = {
    "b": (
        (432, 325),
        (455, 290),
        (490, 268),
        (525, 259),
        (560, 261),
        (600, 278),
        (630, 305),
        (641, 345),
        (637, 362),
        (612, 392),
        (560, 408),
        (540, 425),
        (525, 444),
        (513, 425),
        (500, 395),
        (488, 368),
        (478, 345),
        (462, 322),
    ),
    "c": (
        (330, 428),
        (345, 405),
        (375, 390),
        (410, 383),
        (450, 388),
        (480, 405),
        (492, 420),
        (480, 430),
        (466, 455),
        (464, 476),
        (445, 515),
        (422, 546),
        (410, 546),
        (398, 525),
        (376, 482),
        (388, 470),
        (368, 425),
        (340, 432),
    ),
    "d": (
        (523, 452),
        (530, 432),
        (570, 423),
        (610, 427),
        (650, 440),
        (690, 462),
        (725, 492),
        (715, 500),
        (692, 485),
        (664, 512),
        (655, 528),
        (620, 545),
        (590, 570),
        (577, 592),
        (565, 585),
        (560, 560),
        (549, 492),
        (572, 490),
        (560, 462),
    ),
}


def flower(n):
    area = poly(*FL[n])
    loss = ((A > 129) & (A < 147) & (L < 150)) | ((L < 112) & (A < 147) & (A > 126))
    if n == "c":
        loss &= (
            poly(
                (414, 438),
                (424, 455),
                (434, 500),
                (455, 470),
                (470, 470),
                (425, 548),
                (405, 548),
                (372, 478),
                (392, 478),
                (402, 500),
            )
            == 0
        )
    bad = cv2.dilate(cv2.morphologyEx((loss & (area > 0)).astype(np.uint8), cv2.MORPH_OPEN, k(2)), k(5)) & area
    return fix(n, area, bad, 1 - area, None, levels=4), cv2.GaussianBlur(area.astype(np.float32), (0, 0), 0.9)


def put(img, src, m, at, to, sc=1, flip=False, tint=(1, 1, 1)):
    """Lays a whole piece again: the point `at` in the original lands on `to`."""
    f = -1 if flip else 1
    M = np.array([[f * sc, 0, to[0] - f * sc * at[0]], [0, sc, to[1] - sc * at[1]]], np.float32)
    lay(
        img,
        np.clip(cv2.warpAffine(src.astype(np.float32), M, (W, H), flags=cv2.INTER_AREA) * np.array(tint), 0, 255),
        cv2.warpAffine(m, M, (W, H)),
    )


def stalk(img, pts, w0, w1, colour):
    p = np.array(pts, float)
    t = np.linspace(0, 1, 120)[:, None]
    c = (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * (2 * p[1] - (p[0] + p[2]) / 2) + t * t * p[2]
    d = np.gradient(c, axis=0)
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    n /= np.linalg.norm(n, axis=1)[:, None]
    wd = (w0 + (w1 - w0) * t) / 2
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.vstack([c + n * wd, (c - n * wd)[::-1]]).astype(np.int32)], 255, cv2.LINE_AA)
    e = np.zeros((H, W), np.uint8)
    cv2.polylines(e, [(c + n * wd * 0.7).astype(np.int32)], False, 255, max(2, int(w1 * 0.22)), cv2.LINE_AA)
    g = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), sigmaX=1.6, sigmaY=22) * 75
    col = (
        np.array(colour, np.float32)
        + g[..., None]
        - cv2.GaussianBlur(e.astype(np.float32) / 255, (0, 0), 2)[..., None] * 22
    )
    lay(img, np.clip(col, 0, 255), cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1))


def clump(img):
    b, c, d = [flower(n) for n in "bcd"]
    green = np.array([116, 148, 126.0])
    blue = np.array([164, 140, 104.0])
    pale = green * 0.6 + np.array([110, 170, 205]) * 0.4
    for p, a, z, q in (
        ([(170, 505), (212, 750), (262, 1000)], 13, 20, green),
        ([(265, 618), (287, 800), (312, 1000)], 12, 16, blue),
        ([(171, 752), (190, 870), (228, 1000)], 9, 13, blue),
        ([(577, 588), (548, 790), (492, 1000)], 12, 20, pale),
        ([(314, 438), (336, 650), (346, 1000)], 20, 26, green),
        ([(417, 540), (411, 740), (402, 1000)], 14, 11, blue),
        ([(523, 436), (477, 650), (464, 1000)], 18, 28, green),
    ):
        stalk(img, p, a, z, q)
    put(img, *c, (416, 546), (171, 757), 0.74)
    put(img, *c, (416, 546), (265, 626), 0.86, True, (0.94, 1.02, 1))
    put(img, *b, (524, 444), (170, 515), 0.84)
    put(img, *b, (524, 444), (314, 446), 1, True)
    img0 = img
    lay(img0, *c)
    lay(img0, *b)
    lay(img0, *d)
    lv = poly(
        (292, 1010),
        (318, 968),
        (335, 1000),
        (360, 985),
        (378, 1010),
        (395, 973),
        (410, 985),
        (428, 960),
        (445, 985),
        (460, 963),
        (495, 975),
        (518, 1010),
        (522, 1060),
        (500, 1105),
        (480, 1122),
        (450, 1118),
        (420, 1140),
        (390, 1135),
        (350, 1140),
        (320, 1110),
        (300, 1085),
    )
    bad = cv2.dilate(((A < 150) & (lv > 0)).astype(np.uint8), k(3)) & lv
    f = fix("l", lv, bad, 1 - lv, None, levels=4)
    m = cv2.GaussianBlur(lv.astype(np.float32), (0, 0), 0.9)
    half = m.copy()
    half *= 1 - poly((412, 900), (412, 1080), (372, 1142), (600, 1142), (600, 900))
    put(img, f, half, (292, 1140), (196, 1138), 0.97)
    lay(img, f, m)


def lay(img, src, m):
    m = m[..., None] if m.ndim == 2 else m
    img[:] = img * (1 - m) + src * m


if __name__ == "__main__":
    out = ground()
    strip = w[1149:1167, 1420:1760].astype(np.float32)
    strip = np.vstack([strip, strip[::-1]])
    strip = np.hstack([strip, strip[:, ::-1]])
    strip = np.tile(strip, (2, 4, 1))[:, :W]
    m = np.zeros((H, W), np.float32)
    m[FOOT:] = 1
    m = cv2.GaussianBlur(m, (0, 0), 1)
    g = np.zeros_like(out)
    g[FOOT - 6 : FOOT - 6 + strip.shape[0]] = strip
    lay(out, g, m)
    clump(out)
    c, m = coat()
    lay(out, c, cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8))
    grain = (
        cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 0.9) * 5
        + cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 5) * 22
    )  # one plaster under everything
    out = np.clip(out + grain[..., None], 0, 255).astype(np.uint8)
    q = cv2.cvtColor(out.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    q[..., 1:] *= 1.2
    q[..., 0] = np.clip((q[..., 0] - 55) * 1.1 + 58, 0, 100)
    out = np.clip(cv2.cvtColor(q, cv2.COLOR_LAB2BGR) * 255, 0, 255).astype(np.uint8)
    cv2.imwrite(sys.argv[2], out[Y0:Y1, X0:X1], [cv2.IMWRITE_WEBP_QUALITY, 86])
