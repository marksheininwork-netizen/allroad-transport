"""Compare visible text of original page snapshots with the built pages.
Usage: python3 -I parity.py <snapshot_dir> <site_dir>"""
import sys, re, json, difflib
from pathlib import Path
from bs4 import BeautifulSoup
sys.path.insert(0, str(Path(__file__).parent))
SRC, SITE = Path(sys.argv[1]), Path(sys.argv[2])
import importlib.util
spec = importlib.util.spec_from_file_location("b", Path(__file__).parent / "build.py")
PAGES = {
 "Home": "/", "About": "/About", "Services": "/Services", "Contact": "/Contact", "GetQuote": "/GetQuote",
 "CookiePolicy": "/CookiePolicy", "PrivacyPolicy": "/PrivacyPolicy", "TermsConditions": "/TermsConditions",
 "Accessibility": "/Accessibility", "SecurityPolicy": "/SecurityPolicy", "Testimonials": "/Testimonials",
 "TrackOrder": "/TrackOrder", "Blog": "/Blog",
 **{f"Blog_{s}": f"/Blog/{s}" for s in ["sea-freight-trends-2025","road-freight-balkans","multimodal-transport-benefits","cargo-insurance-guide","rail-europe-asia","sustainability-logistics"]},
 **{f"services_{s}": f"/services/{s}" for s in ["road","sea","rail","multimodal","insurance"]},
}
def text(soup, part):
    el = soup.find(part)
    if el is None: return []
    for t in el.find_all(["script","style","svg"]): t.decompose()
    return [l.strip() for l in el.get_text("\n").split("\n") if l.strip()]
def imgs(soup):
    m = soup.find("main"); return [i.get("alt","") for i in m.find_all("img")] if m else []
res = {}
for stem, route in PAGES.items():
    o = BeautifulSoup((SRC/f"{stem}.html").read_text(encoding="utf-8"), "lxml")
    p = SITE/(route.strip("/") or "")/"index.html" if route != "/" else SITE/"index.html"
    n = BeautifulSoup(p.read_text(encoding="utf-8"), "lxml")
    out = {}
    for part in ("main", "footer"):
        a, b = text(o, part), text(n, part)
        d = [x for x in difflib.unified_diff(a, b, lineterm="", n=0) if not x.startswith(("---","+++","@@"))]
        out[part] = d
    out["img_alts_same"] = imgs(o) == imgs(n)
    out["img_count"] = len(imgs(n))
    ot = re.sub(r"\s+"," ",o.title.get_text()).strip(); nt = n.title.get_text().strip()
    out["title_same"] = ot == nt
    res[route] = out
for r, v in res.items():
    flag = "OK " if not v["main"] and not v["footer"] and v["img_alts_same"] and v["title_same"] else "DIFF"
    print(flag, r, "imgs=%d" % v["img_count"], ("main:%s" % v["main"]) if v["main"] else "", ("footer:%s" % v["footer"]) if v["footer"] else "", "" if v["title_same"] else "TITLE")
json.dump(res, open(SITE.parent/"parity.json","w"), indent=1)
