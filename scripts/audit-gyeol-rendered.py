#!/usr/bin/env python3
"""OIYO 결 rendered-HTML audit ratchet (from company-brain scripts/oiyo-ecosystem/audit-gyeol-rendered.py, 2026-12-20).
Usage: python3 scripts/audit-gyeol-rendered.py dist [--update]
"""
import json, os, re, sys
from html.parser import HTMLParser

VOID = {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}
BOX_TAGS = {"div","section","article","aside","li","details","fieldset","figure","a","form","nav","ul","ol","label"}
PAD = re.compile(r"(^|\s)(p|px|py)-(2|2\.5|3|4|5|6|8)(\s|$)")
# 2026-12-20: --text-xs is now 0.8125rem (13px), so only count <=12px arbitrary values and <0.75rem.
SMALL = re.compile(r"(^|\s)(text-\[(?:[0-9]|1[0-2])(?:\.\d+)?px\]|text-\[0?\.[0-6]\d*rem\]|text-\[0?\.7[0-4]\d*rem\])(\s|$)")

def is_card(tag, cls):
    if tag not in BOX_TAGS or not cls or re.search(r"(^|\s)inline-(flex|block)(\s|$)", cls):
        return False
    toks = cls.split()
    rounded = any(t.startswith("rounded") and t not in ("rounded-none", "rounded-full") and not t.startswith("rounded-t") and not t.startswith("rounded-b") for t in toks)
    if not rounded:
        return False
    border = any(t == "border" or re.fullmatch(r"border-(2|4)", t) for t in toks)
    filled = any(t.startswith("bg-card") or t.startswith("bg-background") or t.startswith("bg-white") or t.startswith("bg-muted") or t.startswith("bg-accent") or t.startswith("bg-primary/") for t in toks)
    shadow = any(re.fullmatch(r"shadow(-(xs|sm|md|lg|xl))?", t) for t in toks)
    padded = bool(PAD.search(cls)) or any(re.match(r"p-\d", t) for t in toks)
    return padded and (border or shadow or (filled and border)) or (border and filled)

class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.nested = 0
        self.small = 0
        self.manual_ads = []
        self.adsense_loader = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class") or ""
        if a.get("data-manual-ad"):
            self.manual_ads.append(a["data-manual-ad"])
        if tag == "script" and "adsbygoogle" in (a.get("src") or ""):
            self.adsense_loader = True
        if SMALL.search(cls):
            self.small += 1
        if tag in VOID:
            return
        card = is_card(tag, cls) and not a.get("data-manual-ad")
        if card and any(c for _, c in self.stack):
            self.nested += 1
        self.stack.append((tag, card))
    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break
    def handle_data(self, data):
        if "adsbygoogle.js" in data:
            self.adsense_loader = True

def main():
    dist = sys.argv[1] if len(sys.argv) > 1 else "dist"
    update = "--update" in sys.argv
    baseline_path = os.path.join("scripts", "gyeol-rendered-baseline.json")
    nested_total = 0
    small_total = 0
    idx_pages = 0
    for root, _, files in os.walk(dist):
        for f in files:
            if not f.endswith(".html"):
                continue
            html = open(os.path.join(root, f), encoding="utf-8", errors="ignore").read()
            if re.search(r'<meta[^>]+name="robots"[^>]+noindex', html):
                continue
            idx_pages += 1
            p = P()
            try:
                p.feed(html)
            except Exception:
                pass
            nested_total += p.nested
            small_total += p.small
    print(f"audit:gyeol-rendered — indexable={idx_pages}, nested={nested_total}, small={small_total}")
    if update:
        json.dump({"nested": nested_total, "small": small_total, "updated": "2026-12-20"}, open(baseline_path, "w"), indent=2)
        return
    base = json.load(open(baseline_path))
    if nested_total > base["nested"] or small_total > base["small"]:
        print(f"FAIL: regression vs baseline nested={base['nested']}, small={base['small']}", file=sys.stderr)
        sys.exit(1)
    print(f"PASS: within baseline (nested <= {base['nested']}, small <= {base['small']})")

if __name__ == "__main__":
    main()
