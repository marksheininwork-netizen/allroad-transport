#!/usr/bin/env python3
"""Build the static AllRoad site from rendered page snapshots.

Usage: python3 -I build.py <snapshot_dir> <out_dir>
Each snapshot is the rendered HTML of one live page. The script keeps the
page markup and text as rendered, strips the Base44 runtime, points every
image at a self-hosted copy under /images/, and adds /assets/site.js for
menus, forms and the accessibility panel.
"""
import json, re, sys, html
from pathlib import Path
from bs4 import BeautifulSoup, Comment

SRC = Path(sys.argv[1])
OUT = Path(sys.argv[2])
ORIGIN = "https://allroad-transport.com"

PAGES = {  # snapshot stem -> route
    "Home": "/", "About": "/About", "Services": "/Services", "Contact": "/Contact",
    "GetQuote": "/GetQuote", "CookiePolicy": "/CookiePolicy", "PrivacyPolicy": "/PrivacyPolicy",
    "TermsConditions": "/TermsConditions", "Accessibility": "/Accessibility",
    "SecurityPolicy": "/SecurityPolicy", "Testimonials": "/Testimonials", "TrackOrder": "/TrackOrder",
    "Blog": "/Blog",
    "Blog_sea-freight-trends-2025": "/Blog/sea-freight-trends-2025",
    "Blog_road-freight-balkans": "/Blog/road-freight-balkans",
    "Blog_multimodal-transport-benefits": "/Blog/multimodal-transport-benefits",
    "Blog_cargo-insurance-guide": "/Blog/cargo-insurance-guide",
    "Blog_rail-europe-asia": "/Blog/rail-europe-asia",
    "Blog_sustainability-logistics": "/Blog/sustainability-logistics",
    "services_road": "/services/road", "services_sea": "/services/sea",
    "services_rail": "/services/rail", "services_multimodal": "/services/multimodal",
    "services_insurance": "/services/insurance",
}

LOGO_PNG = "/images/allroad-logo.png"
LOGO_SVG = "/images/allroad-logo.svg"
ASSETS = {}  # local path -> source URL (written to assets-manifest.json)


def local_image(url):
    u = html.unescape(url)
    if "1d0780ef6_IMG_0200.png" in u:
        ASSETS[LOGO_PNG] = "https://media.base44.com/images/public/69ba0f56559fb6fb8eabda24/1d0780ef6_IMG_0200.png"
        return LOGO_PNG
    if "157ccd395_alroadlogo.svg" in u:
        ASSETS[LOGO_SVG] = "https://media.base44.com/images/public/69ba0f56559fb6fb8eabda24/157ccd395_alroadlogo.svg"
        return LOGO_SVG
    m = re.match(r"https://images\.unsplash\.com/(photo-[0-9a-f-]+)\?w=(\d+)", u)
    if m:
        path = f"/images/photos/{m.group(1)}.jpg"
        w = int(m.group(2))
        prev = ASSETS.get(path)
        prev_w = int(re.search(r"w=(\d+)", prev).group(1)) if prev else 0
        if w > prev_w:
            ASSETS[path] = f"https://images.unsplash.com/{m.group(1)}?w={w}&q=80"
        return path
    return url


def local_href(href):
    if href.startswith(ORIGIN):
        p = href[len(ORIGIN):] or "/"
        return p
    return href


NAV = [
    ("Services", [("Sea Freight", "/services/sea"), ("Road Freight", "/services/road"),
                  ("Rail Freight", "/services/rail"), ("Multimodal Transport", "/services/multimodal"),
                  ("Cargo Insurance", "/services/insurance"), ("All Services", "/Services")]),
    ("Company", [("About Us", "/About"), ("Blog", "/Blog"), ("Testimonials", "/Testimonials"),
                 ("Track & Trace", "/TrackOrder"), ("Get A Quote", "/GetQuote"),
                 ("Accessibility", "/Accessibility"), ("Security Policy", "/SecurityPolicy")]),
]


X_PATHS = '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>'
CHEVRON_PATHS = '<path d="m6 9 6 6 6-6"></path>'
LOGIN_PATHS = ('<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline>'
               '<line x1="15" x2="3" y1="12" y2="12"></line>')
MOBILE_ACCOUNT_CLS = ("inline-flex items-center justify-center whitespace-nowrap transition-colors focus-visible:outline-none "
                      "focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 "
                      "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 shadow h-8 px-3 w-full bg-amber "
                      "hover:bg-amber-dark text-white text-xs gap-1.5 rounded-none font-semibold")


def svg_icon(name, inner, cls):
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" '
            'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" '
            'class="lucide lucide-%s %s" aria-hidden="true">%s</svg>' % (name, cls, inner))


def clean_style(tag):
    st = tag.get("style")
    if not st:
        return
    decls = [d.strip() for d in st.split(";") if d.strip()]
    keep = [d for d in decls if not re.match(r"(opacity|transform)\s*:", d)]
    if keep:
        tag["style"] = "; ".join(keep) + ";"
    else:
        del tag["style"]


def build_page(stem, route, soup_frag_factory):
    raw = (SRC / f"{stem}.html").read_text(encoding="utf-8")
    soup = BeautifulSoup(raw, "lxml")
    title = re.sub(r"\s+", " ", soup.title.get_text()).strip() if soup.title else "AllRoad"
    desc_tag = soup.find("meta", attrs={"name": "description"})
    desc = desc_tag["content"] if desc_tag else ""
    root = soup.find(id="root")

    for t in root.find_all(["script", "style", "noscript"]):
        t.decompose()
    for c in root.find_all(string=lambda s: isinstance(s, Comment)):
        c.extract()
    # Toast containers from the builder runtime
    for d in root.find_all("div", class_=lambda c: c and "z-[100]" in c):
        if d.parent is not None:
            d.decompose()
    for tag in root.find_all(True):
        clean_style(tag)
        if tag.name == "img" and tag.get("src"):
            tag["src"] = local_image(tag["src"])
            if not tag.get("alt"):
                tag["alt"] = ""
            tag["loading"] = tag.get("loading") or ("eager" if "allroad-logo" in tag["src"] else "lazy")
        if tag.name == "a" and tag.get("href"):
            tag["href"] = local_href(tag["href"])
    # Google Map: snapshot flattened the iframe into a div with src
    for d in root.find_all(attrs={"src": re.compile(r"google\.com/maps/embed")}):
        if d.name != "iframe":
            ifr = soup.new_tag("iframe")
            for k, v in d.attrs.items():
                ifr[k] = v
            ifr["loading"] = "lazy"
            ifr["referrerpolicy"] = "no-referrer-when-downgrade"
            ifr["allowfullscreen"] = ""
            d.replace_with(ifr)

    nav = root.find("nav")
    if nav:
        for btn in nav.find_all("button"):
            txt = btn.get_text(strip=True)
            if txt in ("Services", "Company"):
                btn["data-dropdown"] = txt
                btn["aria-expanded"] = "false"
                btn["aria-haspopup"] = "true"
                menu = soup.new_tag("div", attrs={
                    "class": "absolute top-full left-0 mt-2 w-52 bg-navy border border-white/10 shadow-2xl shadow-black/40 py-1 z-50 hidden",
                    "data-dropdown-menu": txt})
                for label, href in dict(NAV)[txt]:
                    a = soup.new_tag("a", href=href, attrs={
                        "class": "block px-5 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors"})
                    a.string = label
                    menu.append(a)
                btn.insert_after(menu)
            elif txt == "My Account":
                # The account area lived on the Base44 login, which has no static
                # equivalent. Keep the button exactly as it looks so the header
                # layout matches, and send visitors to the Contact page.
                a = soup.new_tag("a", href="/Contact", attrs={"class": btn.get("class"), "data-account-link": ""})
                for child in list(btn.contents):
                    a.append(child.extract())
                btn.replace_with(a)
            elif "lg:hidden" in (btn.get("class") or []):
                btn["data-mobile-toggle"] = ""
                btn["aria-label"] = "Open menu"
                btn["aria-expanded"] = "false"
                # Live shows an X while the menu is open
                btn.append(BeautifulSoup(svg_icon("x", X_PATHS, "w-5 h-5 hidden"), "html.parser"))
            elif "mr-2" in (btn.get("class") or []) and not txt:
                btn["data-search-toggle"] = ""
                btn["aria-label"] = "Search"
        # Mobile menu (same markup as the original app)
        mm = soup.new_tag("div", attrs={"class": "lg:hidden bg-navy border-t border-white/8 pb-4 hidden",
                                        "data-mobile-menu": ""})
        items = [("Home", "/Home")] + [(k, v) for k, v in NAV] + [("Contact", "/Contact")]
        for label, target in items:
            wrap = soup.new_tag("div")
            if isinstance(target, list):
                b = soup.new_tag("button", attrs={
                    "class": "w-full flex items-center justify-between px-6 py-3.5 text-sm text-white/60 hover:text-white transition-colors",
                    "data-mobile-sub": label, "type": "button"})
                b.string = label
                b.append(BeautifulSoup(svg_icon("chevron-down", CHEVRON_PATHS, "w-3.5 h-3.5 transition-transform"), "html.parser"))
                sub = soup.new_tag("div", attrs={"class": "bg-black/20 border-l-2 border-amber/30 ml-6 hidden",
                                                 "data-mobile-submenu": label})
                for l2, h2 in target:
                    a = soup.new_tag("a", href=h2, attrs={
                        "class": "block px-6 py-2.5 text-sm text-white/50 hover:text-white transition-colors"})
                    a.string = l2
                    sub.append(a)
                wrap.append(b)
                wrap.append(sub)
            else:
                active = route == target or (route == "/" and target == "/Home")
                a = soup.new_tag("a", href=target, attrs={
                    "class": "block px-6 py-3.5 text-sm transition-colors " +
                             ("text-amber font-semibold" if active else "text-white/60 hover:text-white")})
                a.string = label
                wrap.append(a)
            mm.append(wrap)
        # My Account block at the end of the live mobile menu (sent to Contact,
        # as the desktop button is)
        acc = BeautifulSoup('<div class="px-6 pt-3"><a href="/Contact" data-account-link class="' + MOBILE_ACCOUNT_CLS + '">'
                            + svg_icon("log-in", LOGIN_PATHS, "w-3.5 h-3.5") + 'My Account</a></div>', "html.parser")
        mm.append(acc)
        nav.append(mm)

    # Fixed widgets: cookie banner, accessibility button, chat button
    for d in root.find_all("div", class_=lambda c: c and "fixed" in c):
        cls = " ".join(d.get("class"))
        text = d.get_text(" ", strip=True)
        if "bottom-0 left-0 right-0" in cls and "We use cookies" in text:
            d["data-cookie-banner"] = ""
            d["hidden"] = ""
            for b in d.find_all("button"):
                b["data-cookie-choice"] = "all" if "Accept" in b.get_text() else "essential"
        elif d.find("button", attrs={"aria-label": "Accessibility options"}):
            d["data-a11y-widget"] = ""
            d.find("button", attrs={"aria-label": "Accessibility options"})["data-a11y-toggle"] = ""
        elif d.find("button", attrs={"aria-label": "Chat with us"}):
            b = d.find("button", attrs={"aria-label": "Chat with us"})
            a = soup.new_tag("a", href="/Contact", attrs={"class": " ".join(b.get("class")),
                                                         "aria-label": "Chat with us", "title": "Contact us"})
            for ch in list(b.contents):
                a.append(ch)
            b.replace_with(a)

    main = root.find("main")
    # Blog filters
    if route == "/Blog":
        for b in main.find_all("button"):
            t = b.get_text(strip=True)
            if t in ("All", "Industry News", "Company", "Logistics Tips"):
                b["data-blog-filter"] = t
        for art in main.find_all("article"):
            cat = None
            for t in ("Industry News", "Company", "Logistics Tips"):
                if art.find(string=re.compile(r"^\s*" + re.escape(t) + r"\s*$")):
                    cat = t
                    break
            if cat:
                art["data-category"] = cat
    # "Write a Post" and "Share Your Experience" open the same forms as on the
    # live site (site.js); like the original, what visitors add stays in their
    # own browser.
    for b in main.find_all("button"):
        t = b.get_text(strip=True)
        if t == "Write a Post":
            b["type"] = "button"; b["data-blog-write"] = ""; b["aria-expanded"] = "false"
        elif t == "Share Your Experience":
            b["type"] = "button"; b["data-testimonial-share"] = ""; b["aria-expanded"] = "false"
    # Blog cards: likes and star ratings work as on the live site
    for art in main.find_all("article"):
        link = art.find("a", href=re.compile(r"^/Blog/[^/]+$"))
        if not link:
            continue
        art["data-post-id"] = link["href"].split("/")[-1]
        for btn in art.find_all("button"):
            if re.search(r"\blikes?$", btn.get_text(" ", strip=True)):
                btn["data-like"] = ""
                btn["type"] = "button"
        stars = art.find_all("svg", class_="lucide-star")
        if stars and stars[0].parent.name == "button":
            stars[0].parent.parent["data-rating"] = ""
    # Blog post pages: the rating and likes in the header follow the visitor's
    # own likes and ratings, as on the live site
    m = re.match(r"^/Blog/([^/]+)$", route)
    if m:
        h1 = main.find("h1")
        meta = h1.find_next_sibling("div") if h1 else None
        if meta:
            meta["data-post-meta"] = m.group(1)
    # Forms
    for f in main.find_all("form"):
        f["data-mail-form"] = route.strip("/") or "Home"
        f["action"] = "mailto:info@allroad-transport.com"
        f["method"] = "post"
        f["enctype"] = "text/plain"
        # Replace Radix select (button + hidden native select) with a real select
        for combo in f.find_all("button", attrs={"role": "combobox"}):
            native = combo.find_next("select")
            # Same box as the original Radix trigger: placeholder in the muted
            # colour and the same chevron icon on the right.
            wrap = soup.new_tag("div", attrs={"class": "relative"})
            sel = soup.new_tag("select", attrs={"class": " ".join(combo.get("class")) + " bg-transparent appearance-none pr-9 select-like",
                                                "required": ""})
            chev = combo.find("svg")
            opt = soup.new_tag("option", value="")
            opt.string = combo.get_text(strip=True) or "Select a service"
            sel.append(opt)
            if native:
                for o in native.find_all("option"):
                    if o.get("value"):
                        no = soup.new_tag("option", value=o["value"])
                        no.string = o.get_text(strip=True) or o["value"]
                        sel.append(no)
                native.decompose()
            wrap.append(sel)
            if chev:
                chev = chev.extract()
                chev["class"] = (chev.get("class") or []) + ["absolute", "right-3", "top-1/2", "-translate-y-1/2", "pointer-events-none"]
                wrap.append(chev)
            combo.replace_with(wrap)
        # name + id + label wiring
        n = 0
        for lab in f.find_all("label"):
            field = lab.find_next(["input", "textarea", "select"])
            if not field:
                continue
            n += 1
            name = re.sub(r"[^A-Za-z0-9]+", " ", lab.get_text(" ", strip=True)).strip() or f"field{n}"
            fid = field.get("id") or f"f-{re.sub(r'[^a-z0-9]+', '-', name.lower())}"
            field["id"] = fid
            field["name"] = name
            lab["for"] = fid
        for field in f.find_all(["input", "textarea"]):
            if not field.get("name"):
                field["name"] = field.get("placeholder", "field")
                field["aria-label"] = field.get("placeholder", "field")

    body_html = str(root)
    canonical = ORIGIN + ("/" if route == "/" else route)
    head = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc, quote=True)}">
<link rel="canonical" href="{canonical}">
<link rel="icon" type="image/svg+xml" href="{LOGO_SVG}">
<link rel="apple-touch-icon" href="{LOGO_PNG}">
<meta name="theme-color" content="#000000">
<meta property="og:type" content="website">
<meta property="og:site_name" content="AllRoad">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc, quote=True)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{ORIGIN}{LOGO_PNG}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/extras.css">
<script src="/assets/site.js" defer></script>
</head>
<body>
"""
    out = head + body_html + "\n</body>\n</html>\n"
    dests = [route] if route != "/" else ["/", "/Home"]
    for r in dests:
        p = OUT / r.strip("/") / "index.html" if r != "/" else OUT / "index.html"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(out, encoding="utf-8")
    return title


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    titles = {}
    for stem, route in PAGES.items():
        titles[route] = build_page(stem, route, None)
    (OUT / "assets-manifest.json").write_text(json.dumps(dict(sorted(ASSETS.items())), indent=2) + "\n")
    (OUT / "pages.json").write_text(json.dumps(titles, indent=2) + "\n")
    print(f"built {len(titles)} pages, {len(ASSETS)} assets")


if __name__ == "__main__":
    main()
