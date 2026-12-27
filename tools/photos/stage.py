"""Makes the four pictures of one group for the home screen, in img/home/:
<group>-<0|1>.webp (the photograph) and <group>-<0|1>m.webp (the lifter cut out).

  python3 stage.py <lift> <group> [crop] [gym] [cap] [dx]

Needs raw/<lift>-<0|1>.jpg (the untouched photograph), m/<lift>-<0|1>.png (the
person, from person.swift) and boxes.txt (what person.swift prints).
  crop  width of the frame against its height, for landscape photographs
  gym   how bright the gym behind may be: 0.05 to 0.13
  cap   the brightest anything in the gym may get, for a lamp in the frame
  dx    move the crop sideways, in parts of the photograph's width
Used: cable-shoulder-press shoulders .86 .09; cable-woodchop core .8 .055 (its
right side was then darkened: a machine label shone); low-to-high-cable-fly
chest .8 .085 .34 -.03; and for the rest t-bar-row back, spider-curl arms and
smith-calf-raise legs. Look at the edge of the cut-out against white letters:
a lamp or a machine touching the person gets cut out with them."""
import sys, cv2, numpy as np
lift, g = sys.argv[1:3]
cw, gym_t, cap, dx = (float(a) if a else d for a, d in zip(sys.argv[3:7] + [''] * 4, (.8, .13, 1., 0.)))

def gamma(v, target, lo, hi):
    for _ in range(18):
        q = (lo + hi) / 2
        lo, hi = (lo, q) if np.mean(v ** q) < target else (q, hi)
    return q

for f in '01':
    n = f'{lift}-{f}'
    L = cv2.cvtColor(cv2.imread(f'raw/{n}.jpg'), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    h, w = L.shape
    m = cv2.resize(cv2.imread(f'm/{n}.png', 0), (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    a, b = np.percentile(L, [.5, 99.8]); L = np.clip((L - a) / (b - a), 0, 1); p = m > .5
    local = cv2.createCLAHE(2.0, (6, 6)).apply((L * 255).astype(np.uint8)).astype(np.float32) / 255
    M = .55 * L + .45 * local
    man = np.clip((np.clip(M ** gamma(np.clip(L[p], .01, 1), .42, .45, 1.4), 0, 1) - .42) * 1.18 + .42, 0, 1)
    gym = np.minimum(cv2.GaussianBlur(L ** gamma(np.clip(L[~p], .01, 1), gym_t, .6, 5), (0, 0), 1.6) * .9, cap)
    near = np.clip(cv2.GaussianBlur(m, (0, 0), h * .03) * 2.2, 0, 1)
    gym = gym * (1 - near) + (.5 * gym + .25 * M) * near
    m = np.clip(cv2.GaussianBlur(m, (0, 0), 1) * 1.15 - .1, 0, 1)
    full = man * m + gym * (1 - m)
    if w > h:
        box = [float(x) for x in next(l for l in open('boxes.txt') if l.startswith(f'{lift}-1')).split()[1].split(',')]
        c = int(h * cw); x = min(max(int(((box[0] + box[2]) / 2 + dx) * w) - c // 2, 0), w - c)
        full, man, m = [cv2.resize(z[:, x:x + c], None, fx=720 / c, fy=720 / c, interpolation=cv2.INTER_LANCZOS4) for z in (full, man, m)]
        full, man = [z + .6 * (z - cv2.GaussianBlur(z, (0, 0), 1.6)) for z in (full, man)]
    grain = np.random.default_rng(3).normal(0, .012, full.shape)
    out = lambda z: (np.clip(z + grain, 0, 1) * 255).astype(np.uint8)
    cv2.imwrite(f'{g}-{f}.webp', out(full), [cv2.IMWRITE_WEBP_QUALITY, 82])
    cv2.imwrite(f'{g}-{f}m.webp', np.dstack([out(man)] * 3 + [(np.clip(m, 0, 1) * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 82])
