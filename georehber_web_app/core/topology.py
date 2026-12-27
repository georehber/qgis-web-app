import math


def _rings(geom):
    if geom is None:
        return
    kind = geom["type"]
    if kind == "Polygon":
        for i, r in enumerate(geom["coordinates"]):
            yield geom["coordinates"], i, r, True
    elif kind == "MultiPolygon":
        for poly in geom["coordinates"]:
            for i, r in enumerate(poly):
                yield poly, i, r, True
    elif kind == "LineString":
        yield geom, "coordinates", geom["coordinates"], False
    elif kind == "MultiLineString":
        for i, r in enumerate(geom["coordinates"]):
            yield geom["coordinates"], i, r, False


def _snap(points, digits):
    out = []
    for p in points:
        q = (round(p[0], digits), round(p[1], digits))
        if not out or out[-1] != q:
            out.append(q)
    return out


def _reduce(points, tol):
    n = len(points)
    if n < 3:
        return points
    keep = bytearray(n)
    keep[0] = keep[-1] = 1
    k = math.cos(math.radians(points[0][1])) or 1e-9
    stack = [(0, n - 1)]
    tol2 = tol * tol
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        ax, ay = points[a][0] * k, points[a][1]
        dx, dy = points[b][0] * k - ax, points[b][1] - ay
        length = dx * dx + dy * dy
        best, at = -1.0, a
        for i in range(a + 1, b):
            px, py = points[i][0] * k - ax, points[i][1] - ay
            if length:
                t = (px * dx + py * dy) / length
                t = 0.0 if t < 0 else 1.0 if t > 1 else t
                px -= t * dx
                py -= t * dy
            d = px * px + py * py
            if d > best:
                best, at = d, i
        if best > tol2:
            keep[at] = 1
            stack.append((a, at))
            stack.append((at, b))
    return [p for p, f in zip(points, keep) if f]


def _arc(points, tol, cache):
    first, last = points[0], points[-1]
    flip = (last, points[-2]) < (first, points[1]) if first != last else points[-2] < points[1]
    way = points[::-1] if flip else points
    key = (way[0], way[1], way[-1], len(way))
    done = cache.get(key)
    if done is None:
        if first == last:
            far = max(range(len(way)), key=lambda i: (way[i][0] - way[0][0]) ** 2 + (way[i][1] - way[0][1]) ** 2)
            done = _reduce(way[:far + 1], tol)[:-1] + _reduce(way[far:], tol)
        else:
            done = _reduce(way, tol)
        cache[key] = done
    return done[::-1] if flip else done


def simplify(geoms, tol, digits=5):
    rings = []
    links = {}
    nodes = set()
    for geom in geoms:
        for box, at, ring, closed in _rings(geom):
            pts = _snap(ring, digits)
            if closed:
                if len(pts) > 1 and pts[0] == pts[-1]:
                    pts.pop()
                if len(pts) < 3:
                    rings.append((box, at, None, True))
                    continue
            rings.append((box, at, pts, closed))
            n = len(pts)
            for i, p in enumerate(pts):
                if not closed and i in (0, n - 1):
                    nodes.add(p)
                    continue
                a, b = pts[i - 1], pts[(i + 1) % n]
                pair = (a, b) if a < b else (b, a)
                if links.setdefault(p, pair) != pair:
                    nodes.add(p)
    del links
    cache = {}
    before = after = 0
    for box, at, pts, closed in rings:
        if pts is None:
            box[at] = None
            continue
        before += len(pts)
        n = len(pts)
        if closed:
            start = next((i for i, p in enumerate(pts) if p in nodes), None)
            if start is None:
                start = pts.index(min(pts))
            pts = pts[start:] + pts[:start] + [pts[start]]
        cuts = [0] + [i for i in range(1, len(pts) - 1) if pts[i] in nodes] + [len(pts) - 1]
        out = []
        for a, b in zip(cuts, cuts[1:]):
            part = pts[a:b + 1]
            part = _arc(part, tol, cache) if tol > 0 and len(part) > 2 else part
            out.extend(part if not out else part[1:])
        if closed and len(out) < 4:
            out = pts if n < 5 else [pts[0], pts[n // 3], pts[2 * n // 3], pts[0]]
        after += len(out)
        box[at] = [list(p) for p in out]
    for geom in geoms:
        if geom is None:
            continue
        if geom["type"] == "Polygon":
            c = geom["coordinates"]
            geom["coordinates"] = [r for r in c if r] if c and c[0] else []
        elif geom["type"] == "MultiPolygon":
            geom["coordinates"] = [[r for r in p if r] for p in geom["coordinates"] if p and p[0]]
    return before, after


def round_points(geom, digits=6):
    if geom is None:
        return
    if geom["type"] == "Point":
        geom["coordinates"] = [round(v, digits) for v in geom["coordinates"][:2]]
    elif geom["type"] == "MultiPoint":
        geom["coordinates"] = [[round(v, digits) for v in p[:2]] for p in geom["coordinates"]]
