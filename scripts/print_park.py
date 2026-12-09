# -*- coding: utf-8 -*-
"""Print every rule tab of 口算乐园 with headless Chrome and report page counts.
Usage: python scripts/print_park.py [--html <path>] [--out <dir>] [--shot]
Prints: a20 (2 pages), mul / h100 / int / dec / frac (1 page each). --shot also renders a 1280px home screenshot.
Set CHROME to the Chrome executable if it is not in the default location."""
import io, os, re, subprocess, argparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument("--html", default=os.path.join(ROOT, "assets", "math-park.html"))
ap.add_argument("--out", default=os.path.join(ROOT, "build", "print"))
ap.add_argument("--shot", action="store_true")
ap.add_argument("--chrome", default=os.environ.get("CHROME", r"C:\Program Files\Google\Chrome\Application\chrome.exe"))
a = ap.parse_args()
htmlp, outdir = os.path.abspath(a.html), os.path.abspath(a.out)
os.makedirs(outdir, exist_ok=True)
html = io.open(htmlp, encoding="utf-8").read()
ud = "--user-data-dir=" + os.path.join(outdir, "_ud")
base = [a.chrome, "--headless=new", "--disable-gpu", "--no-sandbox", ud, "--virtual-time-budget=4000"]
for k in ["a20", "mul", "h100", "int", "dec", "frac"]:
    inj = '<script>setTimeout(function(){document.querySelector(\'.ptab[data-p="%s"\').click();},400);</script>' % k
    tmp = os.path.join(outdir, "_tab_%s.html" % k)
    io.open(tmp, "w", encoding="utf-8").write(html.replace("</body>", inj + "</body>"))
    pdf = os.path.join(outdir, "park_%s.pdf" % k)
    subprocess.run(base + ["--print-to-pdf-no-header", "--print-to-pdf=" + pdf, "file:///" + tmp.replace("\\", "/")],
                   capture_output=True, timeout=120)
    n = len(re.findall(rb"/Type\s*/Page(?!s)", io.open(pdf, "rb").read()))
    print(k, "pages:", n)
    os.remove(tmp)
if a.shot:
    shot = os.path.join(outdir, "home.png")
    subprocess.run(base[:5] + ["--window-size=1280,1500", "--screenshot=" + shot, "file:///" + htmlp.replace("\\", "/")],
                   capture_output=True, timeout=120)
    print("screenshot", shot)
