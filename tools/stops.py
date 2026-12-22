"""Rebuild stops.json: critics' picks, new openings and the Snack Sensei's map. Runs every Monday on GitHub, for free."""
import datetime as dt, json, re, sys, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from picks import PICKS, SRC
OUT = Path("stops.json"); TODAY = dt.date.today()
UA = {"User-Agent": "FoghornSF/3 (free walking app; github.com/mbblakey-web/foghorn)"}
NEW_MONTHS = 6

def get(u):
    for i in range(2):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40) as r: return r.read().decode("utf-8", "replace")
        except Exception as e: err = e; time.sleep(2)
    print("  could not read", u[:80], err); return ""
def js(u):
    try: return json.loads(get(u) or "null")
    except ValueError: return None
key = lambda s: re.sub(r"^the|[^a-z0-9]", "", unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower())
city = lambda c: 37.70 < c[0] < 37.835 and -122.52 < c[1] < -122.355

def geocode(a):
    q = urllib.parse.quote(a + ", San Francisco, CA"); time.sleep(1.1)
    j = js("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=" + q)
    if j: c = [round(float(j[0]["lat"]), 6), round(float(j[0]["lon"]), 6)]
    else:
        j = js("https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=json&address=" + q)
        m = (j or {}).get("result", {}).get("addressMatches") or []
        if not m: return None
        c = [round(m[0]["coordinates"]["y"], 6), round(m[0]["coordinates"]["x"], 6)]
    return c if city(c) else None

def closed(name, addr):
    """True when every city business record for this name at this address has ended."""
    w = max(re.findall(r"[A-Z]{3,}", unicodedata.normalize("NFKD", name.upper()).encode("ascii", "ignore").decode()) or [""], key=len); num = re.match(r"\d+", addr)
    if len(w) < 4 or not num: return False
    r = js("https://data.sf.gov/resource/g8m3-pdis.json?" + urllib.parse.urlencode({"$select": "dba_name,dba_end_date,location_end_date", "$limit": 20,
        "$where": f"upper(dba_name) like '%{w}%' and starts_with(full_business_address,'{num[0]} ')"}))
    if not isinstance(r, list) or not r: return False
    ends = [x.get("location_end_date") or x.get("dba_end_date") for x in r]
    return all(ends) and max(ends)[:10] < (TODAY - dt.timedelta(days=45)).isoformat()

def sensei():
    base = "https://smacksmap.com/"; h = get(base); out = []
    for s in re.findall(r'<script[^>]*src="([^":]+\.js)"', h):
        for o in re.findall(r"\{\s*id:\d+,.*?\}(?=\s*[,\]])", get(base + s), re.S):
            f = lambda k: (re.search(k + r":'((?:[^'\\]|\\.)*)'", o) or [0, ""])[1].replace("\\'", "'")
            la, ln = re.search(r"lat:(-?[\d.]+)", o), re.search(r"lng:(-?[\d.]+)", o)
            if la and ln and f("city") == "San Francisco": out.append({"n": f("name").replace("’", "'"), "c": [float(la[1]), float(ln[1])], "a": f("address").split(",")[0], "cu": f("cuisine"), "v": f("instagram") or f("facebook")})
    return [x for x in out if city(x["c"]) and x["v"].startswith("https://")]
def kind(x):
    t = x["n"] + " " + x["cu"]
    return "sweet" if re.search(r"dessert|ice cream|baker|donut|helad", t, re.I) else "coffee" if re.search(r"coffee|cafe$", t, re.I) else "bar" if re.search(r"brew|social|\bbar\b", t, re.I) else "food"

def main():
    old = json.loads(OUT.read_text()) if OUT.exists() else {"stops": []}
    seen = {s.get("a"): s["c"] for s in old["stops"] if s.get("a")}; stops = []; gone = []
    for line in PICKS.strip().splitlines():
        n, k, a, d, src, *o = [x.strip() for x in line.split("|")]
        if o:
            y, m = map(int, o[0].split("-"))
            if (TODAY.year - y) * 12 + TODAY.month - m >= NEW_MONTHS: gone.append(n + " (no longer new)"); continue
        c = seen.get(a) or geocode(a)
        if not c: gone.append(n + " (address not found)"); continue
        if closed(n, a): gone.append(n + " (closed, by city records)"); continue
        s = {"n": n, "k": k, "c": c, "a": a, "d": re.sub(r"^New\. ", "", d), "w": "new" if o else "top", "s": SRC[src]}
        if o: s["o"] = o[0]
        stops.append(s)
    sm = sensei()
    if len(sm) < 10: sm = [{"n": s["n"], "c": s["c"], "a": s["a"], "cu": s.get("cu", ""), "v": s["v"]} for s in old["stops"] if s.get("v")]; print("kept last week's Snack Sensei list")
    for x in sm:
        hit = next((s for s in stops if key(s["n"])[:7] == key(x["n"])[:7] and abs(s["c"][0] - x["c"][0]) < .003 and abs(s["c"][1] - x["c"][1]) < .003), None)
        if hit: hit["v"] = x["v"]; hit["cu"] = x["cu"]; continue
        if closed(x["n"], x["a"]): gone.append(x["n"] + " (closed, by city records)"); continue
        stops.append({"n": x["n"], "k": kind(x), "c": [round(v, 6) for v in x["c"]], "a": x["a"], "d": x["cu"] + ", on the Snack Sensei's map", "w": "sensei", "cu": x["cu"], "v": x["v"], "s": ["Snack Sensei Smacks Map", "https://smacksmap.com/"]})
    was, now = {s["n"] for s in old["stops"]}, {s["n"] for s in stops}
    print(len(stops), "stops;", sum(s["w"] == "new" for s in stops), "new;", sum("v" in s for s in stops), "with a Snack Sensei video"); print("dropped:", gone); print("added:", sorted(now - was)); print("removed:", sorted(was - now))
    if len(stops) < 40: sys.exit("Too few stops, keeping last week's list.")
    OUT.write_text(json.dumps({"checked": TODAY.isoformat(), "stops": stops}, ensure_ascii=False, separators=(",", ":")).replace('{"n"', '\n{"n"'))
main()
