#!/usr/bin/env python3
"""Build the redesigned allroad-transport.com into redesign/dist.

Same pages at the same addresses and the same words (read from redesign/content, the text
of every original page); new layout and photos. The ALLROAD logo is kept.

    python3 -I redesign/build.py [--base /prefix]
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "kit"))
import kit
from kit import e, icon, img, u, page, page_hero, cta_band, stats_html, checks, md_body, slugify, contact_items, map_embed

EMAIL = "info@allroad-transport.com"
PHONE = ("+381631206764", "+381 63 1206764", "")
kit.CONFIG.update({
    "name": "ALLROAD", "legal": "ALLROAD d.o.o.", "domain": "https://allroad-transport.com",
    "out": os.path.join(HERE, "dist"), "static": os.path.join(HERE, "static"),
    "brand_text": False, "favicon": "/img/allroad-logo.svg", "email": EMAIL, "phones": [PHONE],
    "address": "Novi Sad, Pavla Papa 14, Serbia", "map_q": "Pavla Papa 14, Novi Sad, Serbia",
    "cta": ("Get A Quote", "/GetQuote"), "topbar_tag": "NOVI SAD · SERBIA",
    "footer_about": "Full range of freight forwarding and chartering services around the world. Professionally. Reliably. On time.",
    "footer_note": "Transport and Logistics Services · Novi Sad, Serbia", "foot_big": "All roads will meet.",
    "home_title": "ALLROAD | Global Freight Forwarding — All roads will meet.",
    "theme_css": """:root{--ink:#17154a;--ink-2:#221f63;--ink-3:#2f2b7a;--paper:#f3f5f8;--paper-2:#e6ebf1;--line:#d5dce5;
--accent:#009fe3;--accent-ink:#0070a3;--accent-soft:#dcf1fb;--accent-light:#6fd0ff;--sea:#312783;--glow:rgba(0,159,227,.3)}
.site-footer .brand img.logo.wide{background:#fff;padding:.55rem .8rem;border-radius:12px;height:3.6rem}
.a11y-btn{left:auto;right:1rem}.a11y-panel{left:auto;right:1rem}""",
})
kit.setup(sys.argv)
kit.CONFIG["logo_html"] = f'<img class="logo wide" src="{u("/img/allroad-logo.svg")}" alt="ALLROAD">'

C = os.path.join(HERE, "content")


def read(name):
    with open(os.path.join(C, name + ".md"), encoding="utf-8") as f:
        return [l.strip() for l in f.read().split("\n") if l.strip() and not l.startswith("[img:")]


SERVICES = [  # route, title, photo, icon
    ("services/sea", "Sea Freight", "sea", "ship"),
    ("services/road", "Road Freight", "road-mtn", "truck"),
    ("services/rail", "Rail Freight", "rail", "layers"),
    ("services/multimodal", "Multimodal Transport", "multimodal", "globe"),
    ("services/insurance", "Cargo Insurance", "insurance", "shield"),
]
LEGAL = [("PrivacyPolicy", "Privacy Policy"), ("TermsConditions", "Terms & Conditions"), ("CookiePolicy", "Cookie Policy"),
         ("SecurityPolicy", "Security Policy"), ("Accessibility", "Accessibility")]
kit.CONFIG["nav"] = [
    ("Home", "/"), ("About", "/About"),
    ("Services", [("All Services", "/Services", "")] + [(t, "/" + r, "") for r, t, _, _ in SERVICES]),
    ("Blog", "/Blog"), ("Testimonials", "/Testimonials"), ("Track", "/TrackOrder"), ("Contact", "/Contact"),
]
kit.CONFIG["footer_cols"] = [
    ("Services", [(t, "/" + r) for r, t, _, _ in SERVICES]),
    ("Company", [("About Us", "/About"), ("Our Services", "/Services"), ("Blog", "/Blog"), ("Get A Quote", "/GetQuote"), ("Contact Us", "/Contact")]),
    ("Legal", [("Privacy Policy", "/PrivacyPolicy"), ("Terms & Conditions", "/TermsConditions"), ("Cookie Policy", "/CookiePolicy"), ("Accessibility", "/Accessibility")]),
]

GET_STARTED = cta_band("Ready to get started?", "Get a competitive quote from our team today.", [("/GetQuote", "Get A Quote"), ("/Services", "All Services")])

# ---------------------------------------------------------------- Services index (also gives short texts)
S = read("Services")
SHORT = {}
for i, l in enumerate(S):
    if l.startswith("## ") and i + 1 < len(S):
        SHORT[l[3:]] = S[i + 1]
SHORT["Multimodal Transport"] = SHORT.get("Multimodal Transportation", "")


def svc_card(route, title, photo, n):
    return (f'<a class="svc rv" href="{u("/" + route)}"><figure>{img(photo, title, "(max-width: 600px) 100vw, (max-width: 1080px) 50vw, 33vw")}</figure>'
            f'<div class="body"><span class="idx">{n:02d}</span><h3>{e(title)}</h3><p>{e(SHORT.get(title, ""))}</p><span class="arrow-link">Learn more {icon("arrow")}</span></div></a>')


cards = "".join(svc_card(r, t, p, n + 1) for n, (r, t, p, _) in enumerate(SERVICES))
body = page_hero("Logistics Solutions", S[2], "terminal", "Aerial view of a container yard", [("Home", "/"), ("Services", None)], label="Our Services")
body += f'<section class="section"><div class="wrap"><div class="grid g3">{cards}</div></div></section>'
body += cta_band("Need a custom logistics solution?", "Contact us today and let our team find the perfect freight solution for your business.", [("/GetQuote", "Get A Quote"), ("/Contact", "Contact Us")])
page("Services", "Our Services", S[2], body, keywords="sea road rail multimodal insurance", featured=True)

# ---------------------------------------------------------------- Service pages
for n, (route, title, photo, ic) in enumerate(SERVICES):
    L = read("services_" + route.split("/")[1])
    t = L.index("# " + title)
    lead = L[t + 1]
    rest = L[t + 2:L.index("## Ready to get started?")]
    paras = [x for x in rest if len(x) > 90]
    bullets = [x for x in rest if len(x) <= 90]
    others = [s for s in SERVICES if s[0] != route]
    oc = "".join(svc_card(r, tt, p, k + 1) for k, (r, tt, p, _) in enumerate(others[:3]))
    body = page_hero(title, lead, photo, title, [("Home", "/"), ("Services", "/Services"), (title, None)], label="Our Services")
    body += f'''<section class="section"><div class="wrap split" style="align-items:start">
  <div class="rv"><span class="label">{icon(ic) if False else ""}{n + 1:02d} · {e(title)}</span>{"".join(f'<p class="lead">{e(p)}</p>' if k == 0 else f"<p>{e(p)}</p>" for k, p in enumerate(paras))}
    <a class="btn" href="{u("/GetQuote")}">Get A Quote {icon("arrow")}</a></div>
  <div class="card rv"><span class="idx">WHAT'S INCLUDED</span>{checks(bullets)}</div>
</div></section>
{GET_STARTED}
<section class="section alt"><div class="wrap"><div class="section-head"><h2>Other services</h2><p><a class="arrow-link" href="{u("/Services")}">All Services {icon("arrow")}</a></p></div><div class="grid g3">{oc}</div></div></section>'''
    page(route, title, lead, body, active="Services", keywords=" ".join(bullets), og_image=photo + ".jpg")

# ---------------------------------------------------------------- Home
H = read("Home")
st = [(H[i], H[i + 1]) for i in range(H.index("3,000+"), H.index("3,000+") + 8, 2)]
quote = H[next(i for i, x in enumerate(H) if x.startswith("> "))][2:].strip('"“” ')
feat = "".join(svc_card(r, t, p, n + 1) for n, (r, t, p, _) in enumerate(SERVICES[1:]))
body = f'''<section class="hero">{img("sea", "Container ship at sea", eager=True)}<div class="wrap">
  <span class="label">Global Freight Forwarding</span>
  <h1>All roads <em>will meet.</em></h1>
  <p class="lead">Full range of freight forwarding services around the world. Professionally. Reliably. On time.</p>
  <div class="btn-row"><a class="btn" href="{u("/GetQuote")}">Get A Quote {icon("arrow")}</a><a class="btn ghost" href="{u("/Services")}">Our Services</a></div>
  {stats_html(st, "hero-stats")}
</div></section>

<section class="section"><div class="wrap split">
  <div class="rv"><span class="label">About Us</span><h2>Your Trusted Freight Partner</h2>
    <p class="lead">ALLROAD offers a full range of services in forwarding and chartering around the world. We deal with international sea, auto, rail, and multimodal transport. We are constantly optimizing business processes and expanding the range of services to meet the needs of the modern market.</p>
    <a class="arrow-link" href="{u("/About")}">Learn more about us {icon("arrow")}</a></div>
  <div class="photo-pair rv"><div class="photo">{img("fleet", "Road", "(max-width: 860px) 100vw, 30vw")}</div><div class="photo">{img("rail", "Rail", "(max-width: 860px) 100vw, 22vw")}</div></div>
</div>
<div class="wrap"><div class="pillars"><div>{icon("shield")} Verified Sources</div><div>{icon("globe")} Global Network</div><div>{icon("tag")} Competitive Pricing</div><div>{icon("badge")} Quality Assured</div></div></div></section>

<section class="section alt"><div class="wrap">
  <div class="section-head"><div><span class="label">What We Do</span><h2>Comprehensive Logistics Solutions</h2></div><p></p></div>
  <div class="split" style="margin-bottom:3.5rem">
    <div class="photo rv">{img("sea2", "Sea Freight", "(max-width: 860px) 100vw, 50vw")}</div>
    <div class="rv"><span class="label">01 · Sea Freight</span><h3 style="font-size:clamp(1.5rem,2.4vw,2rem)">Our vast sea transport experience allows us to offer a full service for different types of cargo.</h3>
      <p class="lead" style="font-size:1.05rem">Transportation in containers, bulk, oversize and overweight cargo. Long-term relations with shipping lines give us access to the global portfolio of carriers, covering major ports worldwide.</p>
      <a class="arrow-link" href="{u("/services/sea")}">Learn more about Sea Freight {icon("arrow")}</a></div>
  </div>
  <div class="grid g4">{feat}</div>
</div></section>

<section class="section tight"><div class="wrap"><div class="cta rv"><div><span class="label">Fast response</span><h2>Get a Quick Quote</h2>
  <p>Getting a delivery quote is simple. Fill out our form with the service you need, your cargo details, and we'll get back to you with an approximate price.</p>
  <p>Or call us: <a href="tel:+381631206764" style="color:#fff">+381 63 1206764</a></p></div>
  <div class="btn-row"><a class="btn" href="{u("/GetQuote")}">Get A Quote {icon("arrow")}</a></div></div></div></section>

<section class="section"><div class="wrap quote-block rv">
  <div class="portrait" style="display:grid;place-items:center;background:var(--ink);color:#fff;font-family:var(--display);font-size:3rem;font-weight:800">AR</div>
  <div><blockquote>{e(quote)}</blockquote><div class="who"><b>ALLROAD Team</b><span>Management</span></div></div>
</div></section>

<section class="section dark"><div class="wrap">
  <div class="split">
    <div class="rv"><span class="label">Domestic &amp; Multimodal</span><h2>Comprehensive domestic and international freight options</h2>
      <p class="lead">Our multimodal transport services interlink different modes of freight to optimize delivery costs and timings. These services encompass sea freight options coupled with land-based services such as road or rail — fully coordinated end-to-end.</p>
      <a class="arrow-link" href="{u("/Services")}">View more about our services {icon("arrow")}</a></div>
    <div class="photo rv">{img("agv", "Coastal shipping", "(max-width: 860px) 100vw, 50vw")}</div>
  </div>
  <div class="split flip" style="margin-top:5rem">
    <div class="rv"><h2>Your trusted partner for fast, safe, and efficient freight services</h2>
      <p class="lead">More than just a carrier — we are your strategic ally, offering customized solutions and dedicated support to keep your supply chain moving.</p>
      <a class="btn" href="{u("/Services")}">Discover Our Services {icon("arrow")}</a></div>
    <div class="photo rv">{img("road", "Road", "(max-width: 860px) 100vw, 50vw")}</div>
  </div>
</div></section>'''
page("", "ALLROAD", "Full range of freight forwarding services around the world. Professionally. Reliably. On time.", body, active="/", aliases=("Home",), featured=True)

# ---------------------------------------------------------------- About
A = read("About")
who = A[A.index("## Who We Are") + 1:A.index("## Our Core Values") - 1]
vals, i = [], A.index("## Our Core Values") + 2
while i < len(A) and not A[i].startswith("## "):
    if A[i].startswith("### "):
        vals.append((A[i][4:], A[i + 1]))
    i += 1
mission = A[A.index("## Our Mission") + 1]
vc = "".join(f'<div class="card rv"><span class="idx">{k + 1:02d}</span><h3>{e(h)}</h3><p>{e(p)}</p></div>' for k, (h, p) in enumerate(vals))
body = page_hero("About ALLROAD", A[2], "novisad", "Novi Sad bridge over the Danube at sunset", [("Home", "/"), ("About", None)], label="About Us")
body += f'''<section class="section"><div class="wrap split">
  <div class="rv"><span class="label">01 · Who We Are</span><h2>Who We Are</h2>{"".join(f'<p class="lead">{e(p)}</p>' if k == 0 else f"<p>{e(p)}</p>" for k, p in enumerate(who))}</div>
  <div class="photo tall rv">{img("terminal", "Shipping", "(max-width: 860px) 100vw, 50vw")}</div>
</div></section>
<section class="section alt"><div class="wrap"><div class="section-head"><div><span class="label">02 · Our Core Values</span><h2>Our Core Values</h2></div><p>{e(A[A.index("## Our Core Values") + 1])}</p></div><div class="grid g4">{vc}</div></div></section>
<section class="section dark"><div class="wrap split"><div class="rv"><span class="label">03 · Our Mission</span><h2>Our Mission</h2></div>
  <div class="rv"><p class="statement" style="color:#fff;font-size:clamp(1.25rem,2.2vw,1.7rem)">{e(mission)}</p>
  <ul class="chips-plain" style="margin-top:1.5rem"><li>{icon("check")}Professionally</li><li>{icon("check")}Reliably</li><li>{icon("check")}On Time</li></ul></div></div></section>'''
page("About", "About Us", A[2], body, keywords="about company mission values", featured=True, og_image="novisad.jpg")

# ---------------------------------------------------------------- Blog
B = read("Blog")
POST_PHOTO = {"sea-freight-trends-2025": "sea2", "road-freight-balkans": "road-mtn", "multimodal-transport-benefits": "multimodal",
              "cargo-insurance-guide": "insurance", "rail-europe-asia": "rail", "sustainability-logistics": "green"}
posts = []
for slug in POST_PHOTO:
    L = read("Blog_" + slug)
    t = next(i for i, x in enumerate(L) if x.startswith("# "))
    cat = L[t - 1].split("Back to Blog")[-1].strip()
    m = re.match(r"(.+? \d{4}) (ALLROAD Team)", L[t + 1])
    date, author = (m.group(1), m.group(2)) if m else (L[t + 1], "")
    lines = []
    for x in L[t + 2:]:
        x = x.split("[https://allroad-transport.com/Blog] Back to Blog")[0].strip()
        if not x:
            continue
        # list items that were flattened into one paragraph ("Text: - a - b") become a real list
        if x.count(" - ") >= 2 and not x.startswith("- "):
            head, *items = x.split(" - ")
            lines.append(head.rstrip(":") + ":")
            lines += ["- " + it for it in items]
        else:
            lines.append(x)
    j = B.index("## " + L[t][2:])
    posts.append({"slug": slug, "title": L[t][2:], "cat": cat, "date": date, "author": author, "excerpt": B[j + 1], "lines": lines, "photo": POST_PHOTO[slug]})

for k, p in enumerate(posts):
    nxt = posts[(k + 1) % len(posts)]
    meta = f'<div class="post-meta" style="color:var(--muted-dark)"><span class="cat">{e(p["cat"])}</span><span>{e(p["date"])}</span><span>{e(p["author"])}</span></div>'
    body = f'''<section class="page-hero plain"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="{u("/")}">Home</a> <span>/</span> <a href="{u("/Blog")}">Blog</a> <span>/</span> <span>{e(p["cat"])}</span></nav>
  {meta}<h1 style="font-size:clamp(2rem,4.4vw,3.6rem)">{e(p["title"])}</h1><div style="height:3rem"></div></div></section>
<div class="wrap"><div class="article-cover">{img(p["photo"], p["title"], "(max-width: 1000px) 100vw, 1000px", eager=True)}</div>
<div class="article-body" style="max-width:46rem;margin-inline:auto"><article class="prose">{md_body(p["lines"])}</article>
<p style="margin-top:2.5rem"><a class="arrow-link" href="{u("/Blog")}">Back to Blog {icon("arrow")}</a></p></div></div>
<section class="section"><div class="wrap"><div class="section-head"><h2>Keep reading</h2><p></p></div>
  <a class="post-feature rv" href="{u("/Blog/" + nxt["slug"])}"><figure>{img(nxt["photo"], nxt["title"], "(max-width: 860px) 100vw, 55vw")}</figure><div class="body"><div class="post-meta"><span class="cat">{e(nxt["cat"])}</span><span>{e(nxt["date"])}</span></div><h2>{e(nxt["title"])}</h2><p>{e(nxt["excerpt"])}</p><span class="arrow-link">Read more {icon("arrow")}</span></div></a></div></section>'''
    page("Blog/" + p["slug"], p["title"], p["excerpt"], body, active="Blog", keywords=p["cat"] + " blog", og_image=p["photo"] + ".jpg")

cats = []
for p in posts:
    if p["cat"] not in cats:
        cats.append(p["cat"])
btns = '<button type="button" data-filter="all" aria-pressed="true">All</button>' + "".join(f'<button type="button" data-filter="{slugify(c)}" aria-pressed="false">{e(c)}</button>' for c in cats)
grid = "".join(f'''<a class="post-card tcard rv" data-service="{slugify(p["cat"])}" href="{u("/Blog/" + p["slug"])}" style="padding:0;border:0;background:none;box-shadow:none"><figure>{img(p["photo"], p["title"], "(max-width: 600px) 100vw, 33vw")}</figure>
<div class="post-meta"><span class="cat">{e(p["cat"])}</span><span>{e(p["date"])}</span></div><h3>{e(p["title"])}</h3><p style="color:var(--muted)">{e(p["excerpt"])}</p></a>''' for p in posts)
body = page_hero("ALLROAD Blog", B[2], None, "", [("Home", "/"), ("Blog", None)], label="Insights & News")
body += f'<section class="section"><div class="wrap"><div class="filters" role="group" aria-label="Filter by category">{btns}</div><div class="grid g3" style="row-gap:3rem">{grid}</div></div></section>'
page("Blog", "Blog", B[2], body, keywords="blog news insights", featured=True)

# ---------------------------------------------------------------- Testimonials
T = read("Testimonials")
items, i = [], 3
while i < len(T) and not T[i].startswith("## "):
    q, ini, name, org = T[i:i + 4]
    items.append((q.strip('"“” '), ini, name, org)); i += 4
cards = "".join(f'''<figure class="tcard"><blockquote>“{e(q)}”</blockquote><figcaption class="person"><span class="avatar" aria-hidden="true">{e(ini)}</span><span><b>{e(n)}</b><span>{e(o)}</span></span></figcaption></figure>''' for q, ini, n, o in items)
body = page_hero("Client Testimonials", T[2], None, "", [("Home", "/"), ("Testimonials", None)], label="What Our Clients Say")
body += f'<section class="section"><div class="wrap"><div class="masonry">{cards}</div></div></section>'
body += cta_band(T[i][3:], T[i + 1], [("/GetQuote", "Get A Free Quote")])
page("Testimonials", "Testimonials", T[2], body, keywords="reviews clients")

# ---------------------------------------------------------------- Contact
helps = ["Freight quotes & pricing", "Tracking & shipment status", "Documentation & customs", "General inquiries"]
body = page_hero("Contact Us", "We'd love to hear from you. Fill out the form and our team will respond as soon as possible — typically within one business day.", "novisad", "Novi Sad at sunset", [("Home", "/"), ("Contact", None)], label="Get In Touch")
body += f'''<section class="section"><div class="wrap split" style="align-items:start">
  <div>{contact_items([("clock", "Working Hours", "Mon–Fri: 9:00 – 18:00")])}
    <div class="card" style="margin-top:1.2rem"><span class="idx">WE CAN HELP WITH</span>{checks(helps)}</div>
    {map_embed()}</div>
  <div>{kit.contact_form("Send a Message", "Message Sent!", "Thank you for reaching out. Our team will get back to you shortly.")}</div>
</div></section>'''
page("Contact", "Contact Us", "Novi Sad, Pavla Papa 14, Serbia · +381 63 1206764 · info@allroad-transport.com", body, keywords="contact phone email address novi sad", featured=True)

# ---------------------------------------------------------------- Get a quote
f = lambda id_, label, name, ph="", req=False, typ="text": f'<div class="field"><label for="{id_}">{label}{" <i>*</i>" if req else ""}</label><input id="{id_}" name="{name}" type="{typ}" placeholder="{e(ph)}"{" required" if req else ""}></div>'
opts = "".join(f"<option>{e(t)}</option>" for _, t, _, _ in SERVICES)
body = page_hero("Get A Quote", "Fill in the details below and our team will get back to you with an approximate price for your shipment.", "fleet", "Row of trucks", [("Home", "/"), ("Get A Quote", None)], label="Request A Quote")
body += f'''<section class="section"><div class="wrap split" style="align-items:start;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)">
  <div class="form-card"><div class="form-body"><form id="contact-form" novalidate>
    <input type="hidden" name="subject" value="Quote request">
    <h3><span class="label">01</span> Your Information</h3>
    <div class="row2">{f("q-name", "Full Name", "name", "John Doe", True)}{f("q-email", "Email", "email", "john@company.com", True, "email")}</div>
    <div class="row2">{f("q-phone", "Phone", "phone", "+1 234 567 890", typ="tel")}{f("q-company", "Company", "company", "Company name")}</div>
    <h3 style="margin-top:1.5rem"><span class="label">02</span> Cargo Details</h3>
    <div class="field"><label for="q-service">Service Type <i>*</i></label><select id="q-service" name="service" required><option value="">Select a service</option>{opts}</select></div>
    <div class="row2">{f("q-origin", "Origin", "origin", "City / Port", True)}{f("q-dest", "Destination", "destination", "City / Port", True)}</div>
    <div class="row2">{f("q-type", "Cargo Type", "cargo", "e.g. Electronics, Machinery")}{f("q-weight", "Estimated Weight", "weight", "e.g. 5,000 kg")}</div>
    <h3 style="margin-top:1.5rem"><span class="label">03</span> Additional Details</h3>
    <div class="field"><label for="q-notes">Additional Notes</label><textarea id="q-notes" name="message" placeholder="Any specific requirements, timelines, or special handling instructions..."></textarea></div>
    <button class="btn" type="submit">Submit Quote Request {icon("arrow")}</button>
    <p class="form-note">Submitting opens your email program with your request addressed to {EMAIL}.</p>
  </form></div>
  <div class="form-done" role="status">{icon("check")}<h3>Quote Request Sent</h3><p>Thank you! Our team will get back to you with an approximate price for your shipment.</p></div></div>
  <aside><div class="card"><span class="idx">PREFER TO TALK?</span><p style="margin:.3rem 0"><a href="tel:+381631206764" style="font-weight:600;text-decoration:none">+381 63 1206764</a></p><p style="margin:.3rem 0"><a href="mailto:{EMAIL}">{EMAIL}</a></p><p style="margin:.3rem 0;color:var(--muted)">Mon–Fri: 9:00 – 18:00</p></div></aside>
</div></section>'''
page("GetQuote", "Get A Quote", "Fill in the details below and our team will get back to you with an approximate price for your shipment.", body, keywords="quote price request", featured=True)

# ---------------------------------------------------------------- Track
body = page_hero("Track Your Shipment", "Enter your shipment reference number to get real-time status updates.", "agv", "Containers moving at a terminal", [("Home", "/"), ("Track", None)], label="Track & Trace")
body += f'''<section class="section"><div class="wrap">
  <form id="track-form" class="track-box" role="search" novalidate><label class="sr-only" for="t-num">Tracking number</label><input id="t-num" name="tracking" placeholder="Enter tracking number (e.g. AR-2024-00892)" required><button class="btn" type="submit">{icon("package")} Track</button></form>
  <div class="notice" id="track-result" hidden role="status"><b>Tracking In Progress</b>Please contact our team at <a href="mailto:{EMAIL}">{EMAIL}</a> or call <a href="tel:+381631206764">+381 63 1206764</a> for the current status of your shipment.</div>
  <p style="color:var(--muted);margin-top:1rem">Enter a tracking number above to see shipment status.</p>
</div></section>'''
page("TrackOrder", "Track Order", "Enter your shipment reference number to get real-time status updates.", body, keywords="track tracking shipment", featured=True)

# ---------------------------------------------------------------- Legal pages
for route, title in LEGAL:
    L = read(route)
    t = next(i for i, x in enumerate(L) if x.startswith("# "))
    label = L[t - 1] if t else "Legal"
    updated = L[t + 1] if L[t + 1].startswith("Last updated") else ""
    content = [x for x in L[t + (2 if updated else 1):] if not re.fullmatch(r"\d{1,2}", x)]
    content = [x.replace("accessibility widget (eye icon) on the right side", "accessibility widget (the round button) on the right side") for x in content]
    toc = "".join(f'<a href="#{slugify(x[3:])}">{e(x[3:])}</a>' for x in content if x.startswith("## "))
    body = page_hero(L[t][2:], updated, None, "", [("Home", "/"), (title, None)], label=label)
    body += f'<section class="section"><div class="wrap with-toc"><nav class="toc" aria-label="Contents"><b>Contents</b>{toc}</nav><article class="prose">{md_body(content)}</article></div></section>'
    page(route, title, f"{title} — ALLROAD d.o.o.", body, keywords="legal policy " + title)

kit.finish({"services": "/Services"})
