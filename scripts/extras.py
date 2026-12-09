"""Write 404.html (with case-insensitive redirects), sitemap.xml, robots.txt
and .nojekyll into the built site. Usage: python3 -I extras.py <site_dir>"""
import json, re, sys
from pathlib import Path
site = Path(sys.argv[1])
pages = json.loads((site / "pages.json").read_text())
routes = sorted(set(list(pages) + ["/Home"]))
home = (site / "index.html").read_text(encoding="utf-8")
start, end = home.index("<main"), home.index("</main>") + 7
main404 = '''<main class="flex-1"><section class="bg-navy py-32"><div class="max-w-3xl mx-auto px-6 sm:px-10 text-center">
<p class="font-syne font-extrabold text-7xl text-cyan mb-4">404</p>
<h1 class="font-syne text-4xl font-extrabold text-white mb-4">Page Not Found</h1>
<p class="text-white/50 mb-10">The page <span data-missing-path></span> could not be found.</p>
<a class="inline-flex items-center gap-2 bg-cyan hover:bg-cyan-dark text-white font-semibold text-sm px-10 h-14 transition-colors font-space" href="/Home">Go Home</a>
</div></section></main>'''
redirect = ('<script>(function(){var r=%s;var p=location.pathname.replace(/\\/+$/,"")||"/";'
            'var m=r.filter(function(x){return x.toLowerCase()===p.toLowerCase()})[0];'
            'if(m&&m!==p){location.replace(m+location.search+location.hash);return}'
            'document.addEventListener("DOMContentLoaded",function(){var s=document.querySelector("[data-missing-path]");'
            'if(s)s.textContent="\\u201c"+p.replace(/^\\//,"")+"\\u201d"})})();</script>') % json.dumps(routes)
out = home[:start] + main404 + home[end:]
out = out.replace("<title>AllRoad</title>", "<title>Page Not Found | AllRoad</title>")
out = out.replace("</head>", redirect + '\n<meta name="robots" content="noindex">\n</head>')
out = re.sub(r'<link rel="canonical"[^>]*>\n', "", out)
(site / "404.html").write_text(out, encoding="utf-8")
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
sm += [f"  <url><loc>https://allroad-transport.com{r}</loc></url>" for r in sorted(pages)]
sm.append("</urlset>")
(site / "sitemap.xml").write_text("\n".join(sm) + "\n")
(site / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: https://allroad-transport.com/sitemap.xml\n")
(site / ".nojekyll").write_text("")
m = json.loads((site / "assets-manifest.json").read_text())
m["/images/allroad-logo.svg"] = "https://media.base44.com/images/public/69ba0f56559fb6fb8eabda24/157ccd395_alroadlogo.svg"
(site / "assets-manifest.json").write_text(json.dumps(dict(sorted(m.items())), indent=2) + "\n")
