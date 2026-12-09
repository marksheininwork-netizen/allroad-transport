# AllRoad site migration (Base44 → static GitHub site)

Source: https://allroad-transport.com (built on Base44). Inventory taken 2026-12-09 from the live
site's rendered pages, its sitemap.xml and its navigation code. The live site and DNS are untouched.

## How it is built

- `source-snapshot/` holds the rendered HTML of every live page, as captured on 2026-12-09.
- `scripts/build.py` turns each snapshot into a static page at the **same path**. It keeps the
  rendered markup and every word as-is, removes the Base44 runtime, tracking and login, and points
  images at self-hosted copies under `/images/`.
- `static/assets/site.css` is the site's own compiled stylesheet (unchanged). `site.js` re-creates
  the menus, cookie banner, accessibility panel, blog filter, tracking demo and forms without Base44.
- `scripts/extras.py` adds `404.html` (also sends wrong-case links such as `/services/Multimodal`
  to the right page, as the old router did), `sitemap.xml` and `robots.txt`.
- `scripts/parity.py` compares the visible text, image alt text and page title of every built page
  with its snapshot.
- Output is in `site/`. Rebuild: `python3 -I scripts/build.py source-snapshot site && cp -r static/assets site/ && python3 -I scripts/extras.py site`.

## Route table and parity

Text = headings and body text of the page content and footer compared word for word with the live
page. Layout and interactive checks need the preview in a browser and are not verified yet.

| Path | Page | Status | Text | Images | Layout (390px / 1440px) |
|---|---|---|---|---|---|
| `/` | AllRoad | 200 | pass | pending download (8) | not verified |
| `/About` | About | 200 | pass | pending download (2) | not verified |
| `/Services` | Services | 200 | pass | pending download (5) | not verified |
| `/Contact` | Contact | 200 | pass | pass (none) (0) | not verified |
| `/GetQuote` | Get Quote | 200 | pass | pass (none) (0) | not verified |
| `/CookiePolicy` | Cookie Policy | 200 | pass | pass (none) (0) | not verified |
| `/PrivacyPolicy` | Privacy Policy | 200 | pass | pass (none) (0) | not verified |
| `/TermsConditions` | Terms Conditions | 200 | pass | pass (none) (0) | not verified |
| `/Accessibility` | Accessibility | 200 | pass | pass (none) (0) | not verified |
| `/SecurityPolicy` | Security Policy | 200 | pass | pass (none) (0) | not verified |
| `/Testimonials` | Testimonials | 200 | pass | pass (none) (0) | not verified |
| `/TrackOrder` | Track Order | 200 | pass | pass (none) (0) | not verified |
| `/Blog` | Blog | 200 | pass | pending download (6) | not verified |
| `/Blog/sea-freight-trends-2025` | Sea Freight Trends 2025 | 200 | pass | pending download (1) | not verified |
| `/Blog/road-freight-balkans` | Road Freight Balkans | 200 | pass | pending download (1) | not verified |
| `/Blog/multimodal-transport-benefits` | Multimodal Transport Benefits | 200 | pass | pending download (1) | not verified |
| `/Blog/cargo-insurance-guide` | Cargo Insurance Guide | 200 | pass | pending download (1) | not verified |
| `/Blog/rail-europe-asia` | Rail Europe Asia | 200 | pass | pending download (1) | not verified |
| `/Blog/sustainability-logistics` | Sustainability Logistics | 200 | pass | pending download (1) | not verified |
| `/services/road` | Road | 200 | pass | pending download (2) | not verified |
| `/services/sea` | Sea | 200 | pass | pending download (2) | not verified |
| `/services/rail` | Rail | 200 | pass | pending download (2) | not verified |
| `/services/multimodal` | Multimodal | 200 | pass | pending download (2) | not verified |
| `/services/insurance` | Insurance | 200 | pass | pending download (2) | not verified |

`/Home` serves the same page as `/` (the live site redirects `/` to `/Home`).

**Pages passing text parity: 24/24.** Overall pass per page waits on the
image download and a side-by-side visual check.

### Sitemap entries not migrated
| Path | Live behaviour | Here |
|---|---|---|
| `/Account` | Base44 login page | Not migrated (no accounts on a static site) |
| `/BlogPost` | 404 on the live site | 404 |
| `/services/CargoInsurance`, `/services/RailFreight`, `/services/RoadFreight`, `/services/SeaFreight` | 404 on the live site | 404 |
| `/services/Multimodal` | Same page as `/services/multimodal` | 404 page redirects to `/services/multimodal` |

## Images and documents

All 9 images are listed in `site/assets-manifest.json` with their original source (2 logo files on
Base44's media host, 7 photos from Unsplash, each kept at the largest size the site used).
The build environment could not download them, so the **Fetch images** workflow
(Actions tab → Fetch images → Run workflow) downloads them into `site/images/` and commits them.
No PDFs or other documents are linked anywhere on the live site.

## Forms and interactive parts

| Item | Live site | This build | Status |
|---|---|---|---|
| Contact form | Saved to Base44 | Opens the visitor's email app with the message to info@allroad-transport.com | Needs decision: email app vs. a form service |
| Get A Quote form | Saved to Base44 | Same email approach, all fields kept | Needs decision |
| Track & Trace | Shows one built-in sample shipment (AR-2024-00892) for any number entered | Same sample behaviour | Flag: it is demo data, not real tracking |
| Share Your Experience / Write a Post | In-page forms (posts kept only in the visitor's own browser) | Open an email to info@ | Changed |
| Blog likes | Counter in the visitor's browser | Static count | Changed |
| Chat button | Base44 AI chat assistant | Links to the Contact page | Changed |
| My Account button | Base44 login | Removed | Changed |
| Search button | Page search | Simple page finder | Rebuilt |
| Accessibility button | Full panel (text size, spacing, contrast, fonts, animations…) | Panel with text size 80–150%, letter spacing, contrast, invert, grayscale, links, cursor, text and motion options | Rebuilt, a few options dropped (dyslexia font, two-column, mute media) |
| Cookie banner | Accept / Decline | Same; choice remembered in the browser | Rebuilt |
| Google Map (Contact) | Embedded map | Same embed | Kept |
| Analytics | Base44 analytics and visitor tracking | None | Removed |

## SEO
Titles and meta descriptions are kept per page; canonical URLs point to https://allroad-transport.com;
favicon is the AllRoad logo; sitemap.xml lists all 24 pages; robots.txt allows all.
The fonts (Space Grotesk, Syne) still load from Google Fonts as on the live site.

## Switch (not started)
Nothing has been changed on the live domain. Before any switch: every page passes, the owner
approves the preview, the current DNS records are saved here verbatim as the rollback plan, and the
owner gives a go-ahead for the DNS change.
