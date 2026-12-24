# Paints data/nightdoors.jpg: eight leaves of the same classroom door, no two worn alike, the class plate at four ages, a wiped blackboard, two pieces of stained ceiling, a classroom with its lights on, the label of a fire hydrant.
#   python3 -I tools/art/nightdoors.py <web folder>      writes data/nightdoors.jpg and js/nightdoors-print.js. Needs Pillow, numpy and OpenCV
import sys, os, json
import numpy as np, cv2
from PIL import Image
web = sys.argv[1]; S = 2048; A = np.full((S, S, 3), 200, np.float32); BOX = {}
def put(name, im, x, y):
    h, w = im.shape[:2]; assert x + w <= S and y + h <= S, name
    A[y:y + h, x:x + w] = np.clip(im, 0, 255)
    for k in range(1, 4):  # the edge is carried on for a few pixels, so that smaller copies of the sheet do not bleed
        if y - k >= 0: A[y - k, x:x + w] = A[y, x:x + w]
        if y + h - 1 + k < S: A[y + h - 1 + k, x:x + w] = A[y + h - 1, x:x + w]
        if x - k >= 0: A[y:y + h, x - k] = A[y:y + h, x]
        if x + w - 1 + k < S: A[y:y + h, x + w - 1 + k] = A[y:y + h, x + w - 1]
    BOX[name] = [x, y, w, h]
R = np.random.default_rng(41)
def noise(h, w, sy, sx, r):  # smooth noise, zero mean, unit spread
    n = r.standard_normal((h, w)).astype(np.float32); n = cv2.GaussianBlur(n, (0, 0), sigmaX=max(sx, .01), sigmaY=max(sy, .01), borderType=cv2.BORDER_REFLECT)
    return (n - n.mean()) / (n.std() + 1e-6)
def many(h, w, s, r, k=.55, n=4): return sum(noise(h, w, s / 2 ** i, s / 2 ** i, r) * k ** i for i in range(n)) / 1.6
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mul(im, a, c):  # a: how much, c: what it is multiplied by
    im *= 1 - a[..., None] * (1 - np.array(c, np.float32))
def lay(im, a, c): im += (np.array(c, np.float32) - im) * a[..., None]

# ---- the door. x to the right and y up in metres, W by H of them
W, H, PW, PH = .89, 2.055, 360, 840
PANE = (.215, 1.16, .675, 1.78); PANEL = (.145, .17, .745, .93)  # the glass and the moulding below it: the same numbers as in nightdoors.js
def leaf(seed, o):
    r = np.random.default_rng(seed); X = (np.arange(PW) + .5) / PW * W; Y = (1 - (np.arange(PH) + .5) / PH) * H; x, y = np.meshgrid(X.astype(np.float32), Y.astype(np.float32))
    im = np.empty((PH, PW, 3), np.float32); im[:] = np.array([150, 176, 170], np.float32) * (1 + o.get('t', 0)) + np.array(o.get('hue', (0, 0, 0)), np.float32)
    im *= (1 + .020 * noise(PH, PW, 26, .75, r) + .016 * noise(PH, PW, 70, 3, r) + .030 * many(PH, PW, 80, r) + .012 * noise(PH, PW, .8, .8, r))[..., None]  # put on with a wide brush, long ago
    edge = np.minimum(np.minimum(x, W - x), np.minimum(H - y, .5)); hx = o.get('hand', 1) * .385 + .445; hand = np.exp(-(((x - hx) / .10) ** 2 + ((y - 1.02) / .20) ** 2)); inner = np.minimum(np.minimum(x - PANEL[0], PANEL[2] - x), np.minimum(y - PANEL[1], PANEL[3] - y)); glass = np.minimum(np.minimum(x - PANE[0], PANE[2] - x), np.minimum(y - PANE[1], PANE[3] - y))
    mul(im, .22 * np.exp(-(edge / .03) ** 2), (.6, .6, .56)); mul(im, .38 * hand * (.75 + .25 * noise(PH, PW, 9, 7, r).clip(-1, 1)), (.60, .56, .47))
    for d in (inner, glass): mul(im, .30 * np.exp(-((d + .012) / .012) ** 2), (.45, .47, .43)); mul(im, .16 * np.exp(-((d + .012) / .045) ** 2) * (d < .02), (.6, .6, .5))  # dirt gathers along a moulding
    # water that ran down, from the corners of the glass and from the top
    for _ in range(o.get('runs', 9)):
        if r.random() < .55: x0 = PANE[0 if r.random() < .5 else 2] + r.normal(0, .02); y0 = PANE[1] - .015
        else: x0 = r.uniform(.03, W - .03); y0 = r.choice([H, PANEL[1] - .02, PANE[1] - .015])
        l = r.uniform(.12, .85); w = r.uniform(.0016, .006); q = x - x0 - .004 * np.interp(y, np.linspace(0, H, 24), r.standard_normal(24).cumsum() * .35); t = (y0 - y) / l
        mul(im, r.uniform(.16, .42) * np.exp(-(q / w) ** 2) * ((t > 0) & (t < 1)) * np.clip(1 - t, 0, 1) ** .7, (.62, .56, .44))
    # where the water has stood
    lim = .30 + .12 * r.random(); mul(im, .34 * step(lim + .10, 0, y + .03 * many(PH, PW, 40, r)), (.60, .62, .50))
    for h, k in ((.105, .85), (.150, .55), (.205, .45), (.27 + .05 * r.random(), .5), (.40 + .1 * r.random(), .22)):
        d = y - h - .007 * np.interp(x, np.linspace(0, W, 16), r.standard_normal(16)) - .0022 * noise(PH, PW, 1.4, 3.2, r); a = k * (.45 + .55 * step(-.6, 1.2, noise(PH, PW, 12, 26, r)))
        mul(im, a * np.exp(-(d / .0034) ** 2), (.50, .42, .30)); mul(im, a * .45 * step(0, -.004, d) * step(-.055, -.004, d), (.66, .60, .46))
    lay(im, .20 * step(.7, 2.2, many(PH, PW, 26, r)) * step(.9, .15, y), (206, 214, 206))  # a bloom in the paint
    # scuffs of shoes, trolleys, chairs
    M = np.zeros((PH, PW), np.float32); px = lambda a, b: (int(a / W * PW * 8), int((1 - b / H) * PH * 8))
    for _ in range(o.get('kicks', 11)):
        a, b = r.uniform(.05, W - .05), abs(r.normal(.10, .16)) + .03; L = r.uniform(.02, .13); g = r.uniform(-.5, .5); c = r.uniform(-.5, .5); P = np.array([px(a + L * (t - .5) * np.cos(g), b + L * (t - .5) * np.sin(g) + c * L * (t - .5) ** 2) for t in np.linspace(0, 1, 9)], np.int32)
        m = np.zeros_like(M); cv2.polylines(m, [P], False, float(r.uniform(.25, .7)), int(r.integers(1, 5)), cv2.LINE_AA, 3); M = np.maximum(M, cv2.GaussianBlur(m, (0, 0), r.uniform(.5, 1.5)))
    mul(im, M * step(-1.2, .4, noise(PH, PW, .8, 2.5, r)), (.20, .20, .19))
    for _ in range(o.get('lines', 9)):
        a, b = r.uniform(.04, W - .04), r.uniform(.1, 2); g = r.normal(1.5, .7); L = r.uniform(.03, .28); m = np.zeros_like(M); cv2.line(m, px(a, b), px(a + L * np.cos(g), b + L * np.sin(g)), 1., 1, cv2.LINE_AA, 3); lay(im, m * r.uniform(.25, .6), (196, 206, 196) if r.random() < .6 else (92, 104, 98))
    # paint that has come off: first down to an older, paler coat, then to the wood
    f = many(PH, PW, 15, r, .62, 5); low = step(.34, .0, y); rim = np.exp(-(edge / .016) ** 2) * step(-.4, .9, noise(PH, PW, 34, 34, r)); at = o.get('chips', 1.) * (.92 * low * low + .62 * rim + .40 * hand * hand * step(0, 1, noise(PH, PW, 14, 14, r))); wear = f + 2.35 * at
    old, wood = step(2.16, 2.24, wear), step(2.72, 2.82, wear + .25 * noise(PH, PW, 2, 2, r))
    grain = 1 + .16 * noise(PH, PW, 40, .8, r) + .10 * noise(PH, PW, 12, 2.4, r); lay(im, old * .94, (188, 184, 160)); lay(im, wood[..., None][..., 0] * .95, (0, 0, 0)); im += wood[..., None] * .95 * np.array([112, 88, 62], np.float32) * (grain * (1 - .35 * step(.2, .02, y)))[..., None]
    for m, k in ((old, 1.), (wood, .8)):
        e = cv2.GaussianBlur(m, (0, 0), .8); up = np.roll(e, 1, 0) - np.roll(e, -1, 0); mul(im, np.clip(-up, 0, 1) * k * .85 * (1 - 0), (.30, .30, .28)); lay(im, np.clip(up, 0, 1) * k * .45, (224, 226, 212))
    sp = step(2.5, 3.4, noise(PH, PW, 1.0, 1.0, r) + 1.1 * step(.55, .05, y) + .8 * np.exp(-((inner + .01) / .02) ** 2)); mul(im, sp * .7, (.24, .25, .21))  # mould
    # what was once stuck on it
    def rect(a, b, w, h, g=0.):
        c, s = np.cos(g), np.sin(g); u = (x - a) * c + (y - b) * s; v = -(x - a) * s + (y - b) * c; return np.minimum(np.minimum(u, w - u), np.minimum(v, h - v)), u, v
    for q in o.get('stuck', []):
        k, a, b, w, h, g = q; d, u, v = rect(a, b, w, h, g); m = step(-.0008, .0008, d)
        if k == 'ghost':
            lay(im, m * .16, (196, 214, 206)); mul(im, .35 * np.exp(-(d / .0016) ** 2), (.6, .58, .5))
            for i, j in ((0, 0), (1, 0), (0, 1), (1, 1)): e = np.hypot(u - i * w, (v - j * h)) + .004 * noise(PH, PW, 1.2, 1.2, r); mul(im, .55 * step(.014, .008, e), (.70, .58, .36))
        if k == 'tape':
            z = step(-.0006, .0006, np.minimum(d, w - u + .004 * noise(PH, PW, 1.5, 8, r))); lay(im, z * .62, np.array([190, 168, 112]) + 0.); mul(im, z * .3 * step(0, 1.5, noise(PH, PW, 6, 3, r)), (.7, .6, .45)); mul(im, .5 * np.exp(-((v + .0012) / .0014) ** 2) * ((u > 0) & (u < w)), (.5, .5, .5))
        if k == 'torn':  # the corner of a notice, still under its tape
            e = np.minimum(d, .6 * h - np.abs(u - .1 * w) * .55 - (h - v) * .9 + .006 * noise(PH, PW, 3, 3, r)); z = step(-.0006, .0010, e); lay(im, z * .95, (222, 214, 192)); mul(im, z * .30 * step(-.3, 1.4, noise(PH, PW, 14, 14, r)), (.80, .68, .46)); mul(im, .55 * np.exp(-((e + .0016) / .0016) ** 2) * (d > -.004), (.45, .45, .43))
        if k == 'mark':  # half of a round sticker, scraped at with a coin
            e = w - np.hypot(x - a, y - b); z = step(0, .001, e) * step(-.35, .15, noise(PH, PW, 3, 3, r) + (y - b) / w * .9); lay(im, z * .85, (198, 190, 170)); mul(im, z * .5 * step(.002, .0, np.abs(e - .006)), (.6, .35, .3))
    mul(im, .75 * step(.0055, .0012, edge) + .55 * step(.006, 0, y), (.22, .24, .23)); return im
DOORS = [
    dict(kicks=9, stuck=[('ghost', .28, 1.86, .30, .15, .0)]),
    dict(t=.03, chips=1.12, runs=13, stuck=[('tape', .30, .985, .085, .022, .05), ('tape', .52, .99, .07, .022, -.08)]),
    dict(t=-.04, hue=(-2, 1, -3), chips=.8, kicks=17, lines=15),
    dict(t=.01, chips=1.3, runs=7, stuck=[('torn', .235, .985, .13, .12, .04), ('tape', .225, 1.085, .06, .02, .5)]),
    dict(t=.05, hue=(3, 0, -2), chips=.95, runs=16, kicks=6, stuck=[('mark', .13, 1.42, .024, 0, 0)]),
    dict(t=-.02, chips=1.05, lines=6, stuck=[('ghost', .245, .30, .21, .297, .02)]),
    dict(t=.02, hue=(-3, 0, 2), chips=1.2, runs=5, kicks=14, stuck=[('tape', .60, 1.86, .09, .022, .02), ('mark', .76, 1.30, .020, 0, 0)]),
    dict(t=-.05, chips=.9, runs=11, stuck=[('tape', .22, 1.90, .07, .02, -.04), ('tape', .61, 1.905, .07, .02, .06)]),
]
for i, o in enumerate(DOORS): put('leaf%d' % i, leaf(100 + i * 7, o), 6 + (i % 5) * 368, 6 + (i // 5) * 850)

# ---- the plate over the door: the one from signs.jpg, four times, at four ages
sg = np.asarray(Image.open(web + '/data/signs.jpg').convert('RGB').crop((6, 5, 506, 235)).resize((480, 221), Image.LANCZOS)).astype(np.float32)
for i in range(4):
    r = np.random.default_rng(60 + i); h, w = 221, 480; im = sg.copy(); y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    im *= 1 + .02 * noise(h, w, 1, 1, r)[..., None]; fade = (.0, .10, .22, .34)[i]; im += (im.mean((0, 1)) * np.array([1.04, 1.02, .97]) - im) * fade; mul(im, np.full((h, w), (.25, .5, .75, 1.)[i], np.float32), (.96, .93, .82))
    mul(im, .30 * np.exp(-(y / 14) ** 2) + .25 * np.exp(-((h - y) / 7) ** 2), (.62, .58, .50))
    for _ in range((2, 5, 9, 7)[i]):
        x0, l, q = r.uniform(5, w - 5), r.uniform(.2, 1.) * h, r.uniform(1, 4); mul(im, r.uniform(.15, .45) * np.exp(-((x - x0 - 2 * np.sin(y / 31 + x0)) / q) ** 2) * np.clip(1 - y / l, 0, 1), (.62, .50, .34))
    if i > 1:
        n = many(h, w, 46, r); z = n - .55; mul(im, .55 * np.exp(-(z / .035) ** 2), (.60, .47, .30)); mul(im, .28 * step(0, .1, z), (.86, .78, .62))
    for a, b in ((20, 18), (w - 20, 18), (20, h - 18), (w - 20, h - 18)): d = np.hypot(x - a, y - b); mul(im, step(5.4, 4.2, d), (.42, .40, .36)); mul(im, .5 * np.exp(-(np.maximum(d - 5, 0) / 5) ** 2) * (.4 + .2 * i), (.62, .42, .26)); mul(im, .4 * np.exp(-((x - a) / 2.2) ** 2) * (y > b) * np.exp(-(y - b) / 40) * i / 3, (.6, .38, .22))
    im += (np.random.default_rng(i).random((h, w, 1)) - .5) * 3; put('plate%d' % i, im, 6 + i * 488, 1710)

# ---- a blackboard somebody has wiped, with a dry cloth, in a hurry
h, w = 284, 936; r = np.random.default_rng(5); g = np.array([.030, .062, .046], np.float32) * 1.12; lin = np.empty((h, w, 3), np.float32); lin[:] = g; n = many(h, w, 60, r); lin *= (1 + .10 * n)[..., None]; dust = np.zeros((h, w), np.float32)
for _ in range(64):
    m = np.zeros((h, w), np.float32); a, b = r.uniform(30, w - 30), r.uniform(20, h - 20); L = r.uniform(50, 170); t = r.normal(.15, .5); c = r.uniform(-.8, .8); P = np.array([(int(8 * (a + L * (s - .5) * np.cos(t))), int(8 * (b + L * (s - .5) * np.sin(t) + c * L * (s - .5) ** 2))) for s in np.linspace(0, 1, 12)], np.int32); q = int(r.integers(14, 34)); cv2.polylines(m, [P], False, 1., q, cv2.LINE_AA, 3); m = cv2.GaussianBlur(m, (0, 0), 3.2); e = m * (1 - .55 * cv2.erode(m, np.ones((5, 5)))) ; dust = np.maximum(dust * .93, e * r.uniform(.25, .75))
for j in range(5):  # rows of writing that can no longer be read
    for _ in range(26): a = r.uniform(250, 640); b = 46 + j * 44 + r.normal(0, 3); m = np.zeros((h, w), np.float32); cv2.line(m, (int(a), int(b + r.normal(0, 8))), (int(a + r.normal(0, 14)), int(b + r.normal(0, 8))), 1., 2, cv2.LINE_AA); dust += cv2.GaussianBlur(m, (0, 0), 2.6) * .16
dust *= .8 + .25 * noise(h, w, .8, .8, r); y = np.arange(h)[:, None] / h; dust += .10 * np.exp(-((1 - y) / .05) ** 2); lin += np.clip(dust, 0, 1.4)[..., None] * np.array([.060, .066, .062], np.float32); put('board', 255 * np.clip(lin / .92, 0, 1) ** (1 / 2.2), 1112, 856)

# ---- ceiling where the damp has come through. Its edges have the colour of the plain ceiling around it
for i in range(2):
    h, w = 540, 404; r = np.random.default_rng(80 + i * 3); im = np.empty((h, w, 3), np.float32); im[:] = (233, 232, 227); y, x = np.mgrid[0:h, 0:w].astype(np.float32); im *= (1 + .010 * noise(h, w, 2, 2, r) + .012 * many(h, w, 60, r))[..., None]; e = step(0, 60, np.minimum(np.minimum(x, w - x), np.minimum(y, h - y)))
    n = many(h, w, 74, r, .5, 4) - (.25, .55)[i]
    for k, a in ((0., 1.), (.30, .55), (.62, .75), (1.0, .4)):
        z = n - k; mul(im, e * a * .62 * np.exp(-(z / .030) ** 2) * (z < .03), (.70, .56, .36)); mul(im, e * a * .20 * step(-.01, .16, z), (.90, .82, .66))
    q = step(1.9, 2.0, many(h, w, 13, r, .6, 5) + 1.0 * step(.2, 1.2, n)) * e; lay(im, q * .8, (186, 182, 170)); g = cv2.GaussianBlur(q, (0, 0), .9); d = np.roll(g, 1, 0) - np.roll(g, -1, 0); mul(im, np.clip(d, 0, 1) * .8, (.45, .44, .40)); put('damp%d' % i, im, 1112 + i * 412, 1150)

# ---- what one door shows in the water and nowhere else: a classroom with its lights on, seen from low down, so that much of it is ceiling. Traced, coarsely
def lit(w, h, a0, a1, b0, b1, n=4):  # the pane from a0 to a1 and from b0 to b1, in metres, b above the water
    q = (np.arange(w * n) + .5) / n / w, 1 - (np.arange(h * n) + .5) / n / h; a, b = np.meshgrid(a0 + (a1 - a0) * q[0], b0 + (b1 - b0) * q[1]); E = np.array([-1.3, .05, 6.0]); d = np.stack([a - E[0], b - E[1], np.full_like(a, -E[2])], -1); P = np.stack([a, b, np.zeros_like(a)], -1)
    X0, X1, Y1, Z1 = -3.4, 4.6, 2.8, -7.4; t = np.full(a.shape, 1e9); c = np.zeros(a.shape + (3,)); L = [(x, z) for z in (-1.9, -3.5, -5.0, -6.5) for x in (-1.3, .5, 2.3)]
    def hit(ax, at, col):
        k = (at - P[..., ax]) / np.where(np.abs(d[..., ax]) < 1e-6, 1e-6, d[..., ax]); g = (k > 1e-4) & (k < t); p = P + d * k[..., None]; t[g] = k[g]; c[g] = col(p)[g]
    def lamp(p, r): return sum(r / (r + (p[..., 0] - x) ** 2 + (p[..., 2] - z) ** 2 + (p[..., 1] - 2.5) ** 2) for x, z in L)
    paint = lambda k: (lambda p: np.array(k) * (.035 + .125 * lamp(p, .5))[..., None])
    def ceil(p):
        o = paint((.80, .80, .76))(p); o *= np.where(np.abs(((p[..., 2] + 9) % 2.45) - 1.2) < .11, .55, 1.)[..., None]
        for x, z in L:
            m = (np.abs(p[..., 0] - x) < .60) & (np.abs(p[..., 2] - z) < .17); o[m] = (1.05, 1.09, 1.0); m = (np.abs(p[..., 0] - x) < .66) & (np.abs(p[..., 2] - z) < .27) & ~m; o[m] *= .62
        return o
    def far(p):
        o = paint((.78, .77, .70))(p); u, v = p[..., 0], p[..., 1]; m = (v > .95) & (v < 2.35) & (np.abs(u - .4) < 2.9); f = (np.abs(((u - .4 + 2.9) % 1.16) - .58) > .54) | (np.abs(v - 1.9) < .03) | (v < 1.0) | (v > 2.3); o[m & ~f] = (.035, .05, .06); o[m & f] = (.30, .31, .31); o[v < .98] = (paint((.44, .57, .50))(p))[v < .98]; return o
    hit(1, Y1, ceil); hit(2, Z1, far); hit(0, X0, paint((.78, .77, .70))); hit(0, X1, paint((.78, .77, .70)))
    c = c.reshape(h, n, w, n, 3).mean((1, 3)); return 255 * np.clip(c / .92, 0, 1) ** (1 / 2.2)
put('lit', lit(192, 259, -.23, .23, 1.07, 1.69), 1850, 6); put('litair', lit(192, 87, -.41, .41, 2.05, 2.42), 1850, 275)
# ---- the label of the fire hydrant, from the same school
im = np.asarray(Image.open(web + '/data/signs.jpg').convert('RGB').crop((520, 1430, 820, 1580)).resize((192, 96), Image.LANCZOS)).astype(np.float32); r = np.random.default_rng(9); im = im * (1 + .03 * noise(96, 192, 9, 9, r))[..., None]; mul(im, .4 * step(1.2, 2.2, many(96, 192, 9, r)), (.7, .6, .5)); put('hydrant', im, 1850, 372)

Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).save(web + '/data/nightdoors.jpg', quality=88, subsampling=0)
open(web + '/js/nightdoors-print.js', 'w').write('// Where things lie on data/nightdoors.jpg, in pixels: [x, y, width, height]. Written by tools/art/nightdoors.py\nexport const SHEET=' + json.dumps({'size': S, **BOX}, separators=(',', ':')) + ';\n')
print(os.path.getsize(web + '/data/nightdoors.jpg'), BOX)
