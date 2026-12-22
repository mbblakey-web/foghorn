"""Rebuild stops.json: critics' picks, new openings and the Snack Sensei's map. Runs every Monday on GitHub, for free."""
import datetime as dt, html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from picks import PICKS, SRC
UA = {"User-Agent": "FoghornSF/3 (free walking app; github.com/mbblakey-web/foghorn)"}
def get(u, tries=2):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40) as r: return r.read().decode("utf-8", "replace")
        except Exception as e:
            err = e; time.sleep(2)
    print("failed", u[:90], err); return ""
if __name__ == "__main__":
    print("ROBOTS", get("https://smacksmap.com/robots.txt")[:400])
    h = get("https://smacksmap.com/"); print(len(h)); src = re.findall(r'<script[^>]*src="([^"]+)"', h); print(src)
    for s in src:
        if s.startswith("http") and "smacksmap" not in s: continue
        j = get(urllib.parse.urljoin("https://smacksmap.com/", s)); print("==", s, len(j)); i = max(0, j.find("Hook Fish") - 700); print(j[i:i+1700]); print("instagram:", j.count("instagram.com"), "facebook:", j.count("facebook.com"))
    i = h.find("Hook Fish"); print("inline", i, h[max(0,i-700):i+1000] if i > 0 else "")
