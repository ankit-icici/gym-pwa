"""Relight demonstration photos the way the app shows them, and find the lifter.

    python3 tools/photos/relight.py <raw folder> img/lift

<raw folder> holds the untouched photos as <exercise-id>-0.jpg and -1.jpg. Needs
macOS (Apple's person finder, via person.swift), numpy and opencv-python. Prints
the lines to put in js/focus.js. Look at every result before shipping it.
"""
import glob, os, subprocess, sys, tempfile
import cv2
import numpy as np

RAW, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
WORK = tempfile.mkdtemp()


def find_people(files):
    exe = os.path.join(WORK, 'person')
    subprocess.run(['swiftc', '-O', os.path.join(HERE, 'person.swift'), '-o', exe], check=True)
    out = subprocess.run([exe, WORK, *files], check=True, capture_output=True, text=True).stdout
    return {l.split()[0]: [[float(x) for x in b.split(',')] for b in l.split()[1:]]
            for l in out.splitlines()}


def gamma_for(L, where, target, lo, hi):
    """The exposure that brings this part of the photo to the target brightness."""
    v = np.clip(L[where], .01, 1)
    for _ in range(18):
        g = (lo + hi) / 2
        if np.mean(v ** g) < target: hi = g
        else: lo = g
    return g


def relight(name):
    """The lifter is exposed for the lifter; the gym is kept darker and calmer."""
    L = cv2.cvtColor(cv2.imread(f'{RAW}/{name}.jpg'), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    p0, p1 = np.percentile(L, [.5, 99.7])
    L = np.clip((L - p0) / (p1 - p0 + 1e-6), 0, 1)
    m = cv2.resize(cv2.imread(f'{WORK}/{name}.png', 0), (L.shape[1], L.shape[0])).astype(np.float32) / 255
    local = cv2.createCLAHE(1.6, (6, 6)).apply((L * 255).astype(np.uint8)).astype(np.float32) / 255
    L = .5 * L + .5 * local
    person = m > .5
    if person.mean() < .01: return L ** gamma_for(L, np.ones_like(person), .42, .45, 1.3)
    lifter = L ** gamma_for(L, person, .50, .45, 1.05)
    gym = L ** gamma_for(L, ~person, .34, .45, 1.7)
    gym = (gym - .34) * .82 + .34
    a = cv2.GaussianBlur(m, (0, 0), 1.2)
    return np.clip(lifter * a + gym * (1 - a), 0, 1)


def widen(o):
    """An upright photo whole on a 3:2 frame, its own blurred gym at the sides."""
    h, w = o.shape
    W = int(h * 1.5)
    bg = cv2.resize(o, (W, int(h * W / w)))
    y = (bg.shape[0] - h) // 2
    bg = (cv2.GaussianBlur(bg[y:y + h], (0, 0), h * .06) - .34) * .5 + .28
    n = int(w * .1)
    r = np.linspace(0, 1, n)
    r = r * r * (3 - 2 * r)
    e = np.ones(w, np.float32); e[:n] = r; e[-n:] = r[::-1]
    x = (W - w) // 2
    bg[:, x:x + w] = o * e + bg[:, x:x + w] * (1 - e)
    return bg


files = sorted(glob.glob(f'{RAW}/*-[01].jpg'))
people = find_people(files)
os.makedirs(OUT, exist_ok=True)
for ex in sorted({os.path.basename(f)[:-6] for f in files}):
    boxes = []
    for frame in '01':
        name = f'{ex}-{frame}'
        o = relight(name)
        h, w = o.shape
        upright = h > w * .72
        found = people.get(name, [])
        if found:
            b = max(found, key=lambda b: (b[2] - b[0]) * (b[3] - b[1]) * b[4])[:4]
            if upright:
                W = h * 1.5
                b = [(b[0] * w + (W - w) / 2) / W, b[1], (b[2] * w + (W - w) / 2) / W, b[3]]
            boxes.append(b)
        if upright: o = widen(o)
        if o.shape[1] > 1080: o = cv2.resize(o, (1080, 720), interpolation=cv2.INTER_AREA)
        cv2.imwrite(f'{OUT}/{name}.jpg', (o * 255).astype(np.uint8),
                    [cv2.IMWRITE_JPEG_QUALITY, 80, cv2.IMWRITE_JPEG_PROGRESSIVE, 1, cv2.IMWRITE_JPEG_OPTIMIZE, 1])
    if len(boxes) < 2: continue
    # One crop for both photos, with room for the weights around the person.
    x0, y0 = (max(0, min(b[i] for b in boxes)) for i in (0, 1))
    x1, y1 = (min(1, max(b[i] for b in boxes)) for i in (2, 3))
    zoom = min(1 / max((x1 - x0) * 1.3, (y1 - y0) * 1.18, .6), 1.6)
    if zoom <= 1.06: continue
    v = 1 / zoom
    X = min(max((x0 + x1) / 2 - v / 2, 0), 1 - v) / (1 - v) * 100
    Y = min(max((y0 + y1) / 2 - v / 2, 0), 1 - v) / (1 - v) * 100
    print(f"  '{ex}': [{round(zoom, 2)}, {X:.0f}, {Y:.0f}],")
