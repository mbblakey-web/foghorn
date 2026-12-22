"""Record stories with the Kokoro voice model. Only re-records lines whose words changed.

record.py script.json audio 2 6 new   records share 2 of 6 into the folder "new"
record.py merge audio new             folds finished shares into the library
"""
import json, shutil, subprocess, sys, tempfile, urllib.request
from pathlib import Path
import numpy as np

RATE, VOICE, GAP = 24000, "af_heart", 0.22
HORN = "https://cdn.freesound.org/previews/833/833643_7037-lq.mp3"  # Tim Kahn, CC BY 4.0
TAKE = 2  # raise to re-record everything
LOUD = ["-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "24000"]  # loud enough for a street


def to_mp3(samples, rate, path, bitrate="48k", extra=()):
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
                    *extra, "-b:a", bitrate, str(path)], input=pcm, check=True)


def find_blast(x, rate, length=6.0):
    """Start time of the clearest low, steady blast: most 60-260 Hz energy against its surroundings."""
    hop = rate // 10
    n = len(x) // hop
    freqs = np.fft.rfftfreq(hop, 1 / rate)
    band = (freqs > 60) & (freqs < 260)
    e = np.array([np.abs(np.fft.rfft(x[i * hop:(i + 1) * hop] * np.hanning(hop)))[band].sum() for i in range(n)])
    w = 20  # two seconds
    s = np.convolve(e, np.ones(w) / w, "valid")
    ok = s[5:max(6, n - int(length * 10))]
    return max(0.0, (int(np.argmax(ok)) + 5) / 10 - 0.5)


def foghorn(out):
    if out.exists():
        return
    with tempfile.TemporaryDirectory() as d:
        src = Path(d) / "h.mp3"
        req = urllib.request.Request(HORN, headers={"User-Agent": "Mozilla/5.0 (Foghorn SF)"})
        src.write_bytes(urllib.request.urlopen(req, timeout=120).read())
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-t", "240", "-i", str(src), "-f", "s16le", "-ac", "1",
                              "-ar", "44100", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, "<i2").astype(np.float32) / 32768
    a = int(find_blast(x, 44100) * 44100)
    to_mp3(x[a:a + int(6 * 44100)], 44100, out, "96k",
           ["-af", "afade=t=in:d=0.15,afade=t=out:st=4.6:d=1.4,loudnorm=I=-15:TP=-1.5"])


def merge(folder, new):
    out = Path(folder)
    index_file = out / "index.json"
    index = json.loads(index_file.read_text()) if index_file.exists() else {}
    for part in sorted(Path(new).rglob("index*.json")):
        index.update(json.loads(part.read_text()))
    for clip in Path(new).rglob("*.mp3"):
        shutil.copy(clip, out / clip.name)
    index_file.write_text(json.dumps(index, separators=(",", ":")))
    print(len(index), "recordings in the library")


def main(script, folder, share=0, shares=1, new=None):
    out = Path(folder)
    out.mkdir(exist_ok=True)
    try:
        foghorn(out / "foghorn.mp3")
    except Exception as e:  # the app falls back to streaming it
        print("foghorn skipped:", e)
    index_file = out / "index.json"
    index = json.loads(index_file.read_text()) if index_file.exists() else {}
    todo = [s for s in json.loads(Path(script).read_text())
            if index.get(s["id"], {}).get("h") != s["h"] or index[s["id"]].get("v") != TAKE or not (out / f"{s['id']}.mp3").exists()]
    todo = todo[int(share)::int(shares)]
    done = {}
    if new:  # one share of a big job: keep it apart, merge later
        out = Path(new)
        out.mkdir(exist_ok=True)
        index_file, index = out / f"index{share}.json", done
    print(len(todo), "stories to record")
    if todo:
        from kokoro import KPipeline
        speak = KPipeline(lang_code="a")
        for s in todo:
            clips, starts, t = [], [], 0.0
            for part in s["parts"]:
                a = np.concatenate([np.asarray(r[2], dtype=np.float32) for r in speak(part.strip(), voice=VOICE, speed=0.98)])
                starts.append(round(t, 2))
                clips += [a, np.zeros(int(GAP * RATE), np.float32)]
                t += len(a) / RATE + GAP
            to_mp3(np.concatenate(clips), RATE, out / f"{s['id']}.mp3", extra=LOUD)
            index[s["id"]] = {"h": s["h"], "t": starts, "v": TAKE}
            index_file.write_text(json.dumps(index, separators=(",", ":")))
            print("recorded", s["id"], round(t), "s")


if __name__ == "__main__":
    merge(*sys.argv[2:4]) if sys.argv[1] == "merge" else main(*sys.argv[1:6])
