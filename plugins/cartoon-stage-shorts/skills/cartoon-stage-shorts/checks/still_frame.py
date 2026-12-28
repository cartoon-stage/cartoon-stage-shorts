"""still_frame.py — the still-frame meter.

Scores how much the picture changes, every 1 s and every 0.5 s (mean gray difference between
consecutive frames, sampled at 15 fps on a 135x240 copy). In the reference style something moves
every half second; a dead stretch kills retention, above all in the first 3 seconds.

  python still_frame.py ref <folder_with_reference_videos>  -> measures the first 8 s of each reference short
                                                         and saves the thresholds to still_frame_ref.json
  python still_frame.py <your_video.mp4> [from-to seconds] [--opening] [--freeze "f0-f1,..."]
                                                       -> table per second / half second, LOW marks, FAILS count

Without your own reference folder it uses the numbers measured on 29 reference hooks:
  per 1 s: p10 5.27, median 12.23 · per 0.5 s: p10 4.17, median 12.04
Rule: every window >= p10. With --opening (the finished short, from its first frame) the average of the first 3 s has to reach the
median too. One shot alone seldom does: the references get there with cuts and with a camera that travels.
For the same reason, without --opening the p10 asked for is never above the 5.27 and 4.17 of this page, even with your own references.
--freeze exempts frames you froze ON PURPOSE (e.g. a 6-frame hold on an impact), in 30 fps frames.

WARNING: never "fix" a low score with camera shakes or sudden
zooms. That passes this test and makes the video worse. The motion must come from the acting.
Always run "npm run camera" together with this check: it finds the shakes.
Needs: ffmpeg on PATH, numpy.
"""
import json, os, subprocess, sys
try:
    import numpy as np
except ImportError:
    sys.exit("This check needs free Python packages: numpy. SKILL.md, Set up, says how to add them.")

HERE = os.getcwd()     # your project: never inside the plugin folder, updates overwrite it
FPS, W, H, CAP = 15, 135, 240, 30.0
DEFAULT = {"videos": 29, "p10_1s": 5.27, "med_1s": 12.23, "p10_05s": 4.17, "med_05s": 12.04}


def frames(v, t0=0.0, t1=None):
    cmd = ["ffmpeg", "-v", "error", "-ss", str(t0)] + (["-t", str(t1 - t0)] if t1 else []) + \
          ["-i", v, "-vf", f"fps={FPS},scale={W}:{H},format=gray", "-f", "rawvideo", "-"]
    try:
        r = subprocess.run(cmd, capture_output=True)
    except FileNotFoundError:
        sys.exit("This check needs FFmpeg, which is free. SKILL.md, Set up, says how to add it.")
    F = np.frombuffer(r.stdout[:len(r.stdout) // (W * H) * W * H], np.uint8).reshape(-1, H, W).astype(np.float32)
    if len(F) <= FPS // 2:  # never approve what could not be measured
        sys.exit(f"NOT MEASURED: {v} gives {len(F)} frames. {r.stderr.decode(errors='replace').strip() or 'It is too short: render at least one second.'}")
    return F


def diffs(F):
    d = np.abs(F[1:] - F[:-1]).mean(axis=(1, 2))
    return np.minimum(d, CAP), int((d > CAP).sum())     # hard cuts are counted apart and capped


def windows(d, n):
    return [float(d[i:i + n].mean()) for i in range(0, len(d) - n + 1, n)]


def ref(folder):
    if not os.path.isdir(folder):
        sys.exit(f"NOT MEASURED: there is no folder {folder}")
    vs = sorted(f for f in os.listdir(folder) if f.lower().endswith((".mp4", ".mov", ".m4v", ".webm", ".mkv")))
    if not vs:
        sys.exit(f"NOT MEASURED: there are no videos in {folder}")
    s1, s05 = [], []
    for v in vs:
        d, _ = diffs(frames(os.path.join(folder, v), 0, 8.1))
        s1 += windows(d, FPS); s05 += windows(d, FPS // 2)
    R = {"videos": len(vs), "p10_1s": round(float(np.percentile(s1, 10)), 2), "med_1s": round(float(np.median(s1)), 2),
         "p10_05s": round(float(np.percentile(s05, 10)), 2), "med_05s": round(float(np.median(s05)), 2)}
    json.dump(R, open(os.path.join(HERE, "still_frame_ref.json"), "w"), indent=1)
    print(json.dumps(R))


def measure(v, args):
    p = os.path.join(HERE, "still_frame_ref.json")
    R = json.load(open(p)) if os.path.exists(p) else DEFAULT
    t0, t1 = 0.0, None
    if args and "-" in args[0] and not args[0].startswith("--"):
        a, b = args[0].split("-"); t0, t1 = float(a), float(b)
    frz = []
    if "--freeze" in args:
        for r in args[args.index("--freeze") + 1].split(","):
            a, b = r.split("-"); frz.append((int(a) / 30.0, int(b) / 30.0))
    d, cuts = diffs(frames(v, t0, t1))
    print(f"{os.path.basename(v)} · cuts {cuts} · reference ({R['videos']} videos): 1 s p10 {R['p10_1s']} med {R['med_1s']} · 0.5 s p10 {R['p10_05s']} med {R['med_05s']}")
    # The opening is judged as a whole and only on the finished short: half of the windows of the references are below the middle value too.
    opening = [x for i, x in enumerate(d) if t0 + i / FPS < 3.0]; mean = float(np.mean(opening)) if opening else R["med_1s"]
    asked = "--opening" in args
    if asked and not opening: sys.exit("NOT MEASURED: --opening needs the first 3 seconds, and this stretch starts later")
    bad = int(asked and mean < R["med_1s"])
    low = {k: R[k] if asked else min(R[k], DEFAULT[k]) for k in ("p10_1s", "p10_05s")}
    if not asked and R["p10_1s"] > low["p10_1s"]: print(f"  one shot alone, without their cuts: at least {low['p10_1s']} in 1 s and {low['p10_05s']} in 0.5 s")
    if opening: print(f"  first 3 s: average {mean:.1f}, middle of the references {R['med_1s']}" + ("  <MED" if bad else "" if asked else "  (a fail only with --opening)"))
    for name, n, p10, med in (("1 s  ", FPS, low["p10_1s"], R["med_1s"]), ("0.5 s", FPS // 2, low["p10_05s"], R["med_05s"])):
        row = []
        for i, x in enumerate(windows(d, n)):
            ta = t0 + i * n / FPS; tb = ta + n / FPS
            ex = any(ta < e1 and tb > e0 and (min(tb, e1) - max(ta, e0)) >= 0.5 * (tb - ta) for e0, e1 in frz)
            tag = "" if x >= p10 or ex else "LOW"
            bad += bool(tag)
            row.append(f"{ta:.1f}:{x:.1f}{tag}{'(frozen)' if ex else ''}")
        print(f"  {name}: " + " ".join(row))
    print(f"FAILS {bad}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    if len(sys.argv) < 2: print(__doc__); sys.exit(2)
    if sys.argv[1] == "ref": ref(sys.argv[2] if len(sys.argv) > 2 else ".")
    else: measure(sys.argv[1], sys.argv[2:])
