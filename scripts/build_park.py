# -*- coding: utf-8 -*-
"""Assemble the single-file 口算乐园 HTML from assets/modules.
Usage: python scripts/build_park.py [--out <path.html>]   (default: assets/math-park.html)
Parts (all in assets/modules): css_base.txt + mine.css.txt + park.css.txt -> <style>
                               park.body.html -> DOM;  park.js with //__BANK__/__BANK2__/__RC__/__FIT__/__TAB__ placeholders
                               filled from bank.js, bank2.js, rc.txt, fit.txt, tab.txt
                               __HERO__ / __MINER__ / __MOLE__ -> park_hero.b64 / miner.b64 / mole.b64"""
import io, os, argparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOD = os.path.join(ROOT, "assets", "modules")
ap = argparse.ArgumentParser()
ap.add_argument("--out", default=os.path.join(ROOT, "assets", "math-park.html"))
a = ap.parse_args()
rd = lambda n: io.open(os.path.join(MOD, n), encoding="utf-8").read()

css = rd("css_base.txt") + rd("mine.css.txt") + rd("park.css.txt")
js = rd("park.js")
for tag, name in [("//__BANK__", "bank.js"), ("//__BANK2__", "bank2.js"), ("//__RC__", "rc.txt"),
                  ("//__FIT__", "fit.txt"), ("//__TAB__", "tab.txt")]:
    assert tag in js, "placeholder missing: " + tag
    js = js.replace(tag, rd(name))

html = ("<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n"
        "<title>口算乐园 · 选一种口算，玩一种游戏</title>\n<style>" + css + "</style>\n</head>\n<body>"
        + rd("park.body.html") + "<script>" + js + "</script>\n</body>\n</html>")
html = html.replace("__HERO__", rd("park_hero.b64")).replace("__MINER__", rd("miner.b64"))
html = html.replace("__FISHER__", rd("fisher.b64")).replace("__HAMMER__", rd("hammer.b64")).replace("__ARCHER__", rd("archer.b64")).replace("__SCI__", rd("sci.b64"))
for fid in ["m1","m2","m3","m4","m5","f1","f2","f3","f4","f5","p1","p2","p3","p4","p5","i1","i2","i3","i4","i5","d1","d2","d3","d4","d5","r1","r2","r3","r4","r5"]:
    tag = "__FOE_" + fid + "__"
    assert tag in html, "placeholder missing: " + tag
    html = html.replace(tag, rd("foe_" + fid + ".b64"))
assert "__FOE_" not in html, "unreplaced foe placeholder"
for cid in ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'y7', 'y8', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12', 'z1', 'z2', 'z3', 'z4', 'z5', 'z6', 'z7', 'z8']:
    tag = "__COL_" + cid + "__"
    assert tag in html, "placeholder missing: " + tag
    html = html.replace(tag, rd("col_" + cid + ".b64"))
assert "__COL_" not in html, "unreplaced collectible placeholder"
out = os.path.abspath(a.out)
io.open(out, "w", encoding="utf-8", newline="\n").write(html)
print("written", len(html), "chars ->", out)
