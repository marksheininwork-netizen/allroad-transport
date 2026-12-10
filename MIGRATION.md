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
page. Layout = the **Visual check** workflow (`visual-check` branch, Playwright in GitHub Actions)
renders the live page and the built page side by side at 390px and 1440px, compares page height,
element positions and pixels. Results are on the `visual-results` branch (last run 2026-12-10,
commit 3cfeb0c): every page has the same height and element positions at both widths. The only
pixel differences are under 0.6% and come from photos being re-scaled by the browser (`/`, `/Services`,
`/Blog`, `/services/road`).

| Path | Page | Status | Text | Images | Layout (390px / 1440px) |
|---|---|---|---|---|---|
| `/` | AllRoad | 200 | pass | pass (8) | pass |
| `/About` | About | 200 | pass | pass (2) | pass |
| `/Services` | Services | 200 | pass | pass (5) | pass |
| `/Contact` | Contact | 200 | pass | pass (none) (0) | pass |
| `/GetQuote` | Get Quote | 200 | pass | pass (none) (0) | pass |
| `/CookiePolicy` | Cookie Policy | 200 | pass | pass (none) (0) | pass |
| `/PrivacyPolicy` | Privacy Policy | 200 | pass | pass (none) (0) | pass |
| `/TermsConditions` | Terms Conditions | 200 | pass | pass (none) (0) | pass |
| `/Accessibility` | Accessibility | 200 | pass | pass (none) (0) | pass |
| `/SecurityPolicy` | Security Policy | 200 | pass | pass (none) (0) | pass |
| `/Testimonials` | Testimonials | 200 | pass | pass (none) (0) | pass |
| `/TrackOrder` | Track Order | 200 | pass | pass (none) (0) | pass |
| `/Blog` | Blog | 200 | pass | pass (6) | pass |
| `/Blog/sea-freight-trends-2025` | Sea Freight Trends 2025 | 200 | pass | pass (1) | pass |
| `/Blog/road-freight-balkans` | Road Freight Balkans | 200 | pass | pass (1) | pass |
| `/Blog/multimodal-transport-benefits` | Multimodal Transport Benefits | 200 | pass | pass (1) | pass |
| `/Blog/cargo-insurance-guide` | Cargo Insurance Guide | 200 | pass | pass (1) | pass |
| `/Blog/rail-europe-asia` | Rail Europe Asia | 200 | pass | pass (1) | pass |
| `/Blog/sustainability-logistics` | Sustainability Logistics | 200 | pass | pass (1) | pass |
| `/services/road` | Road | 200 | pass | pass (2) | pass |
| `/services/sea` | Sea | 200 | pass | pass (2) | pass |
| `/services/rail` | Rail | 200 | pass | pass (2) | pass |
| `/services/multimodal` | Multimodal | 200 | pass | pass (2) | pass |
| `/services/insurance` | Insurance | 200 | pass | pass (2) | pass |

`/Home` serves the same page as `/` (the live site redirects `/` to `/Home`).

**Pages passing overall (text, images, links, layout at both widths): 24/24.**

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
They were downloaded into `site/images/` by the **Fetch images** workflow on 2026-12-09
(commit 86bb495). All 9 files are real PNG/SVG/JPEG files, and all 149 image references in the
built pages point to a file that exists.
No PDFs or other documents are linked anywhere on the live site.

## Forms and interactive parts

The same visual check opens each of these in both sites and compares the result (pixel difference
in brackets, 2026-12-10).

| Item | Live site | This build | Status |
|---|---|---|---|
| Services and Company menus | Drop-down menus | Same markup and behaviour | Match (0%) |
| Mobile menu | Menu with X icon, one sub-menu open at a time, My Account button | Same | Match (0%) |
| Search button | Opens a search box in the header | Same box, same styles | Match (0%) |
| Accessibility button | Panel: text size, letter spacing, 10 display, text and behaviour options, Reset All | Same panel, same icons and effects | Match (0% for the panel). One deliberate fix: on live, a colour filter (for example Grayscale) only takes effect on the next click; here it takes effect at once |
| Cookie banner | Accept All / Decline, saved as `cookie_consent` | Same | Match |
| Blog likes and star ratings | Counted in the visitor's browser | Same, same storage key | Match (0.12%, photo scaling) |
| Write a Post | In-page form; posts kept only in the visitor's own browser | Same form and behaviour; uploaded pictures kept in the browser instead of on Base44 | Match (0%) |
| Share Your Experience | In-page form; adds the review on the page until reload | Same | Match (0%) |
| Blog post pages | Lose their article text once the visitor has liked or rated a post (a live bug) | Keep the article text | Deliberate fix |
| Contact form | Saved to Base44 | Opens the visitor's email app with the message to info@allroad-transport.com | Needs decision: email app vs. a form service |
| Get A Quote form | Saved to Base44 | Same email approach, all fields kept | Needs decision |
| Track & Trace | Shows one built-in sample shipment (AR-2024-00892) for any number entered | Same sample behaviour | Flag: it is demo data, not real tracking |
| Chat button | Base44 AI chat assistant | Links to the Contact page | Changed (needs Base44) |
| My Account button | Base44 login page | Same button, goes to the Contact page | Changed (needs Base44) |
| Pop-up messages | The code calls them but none appear on live | None appear | Match |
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
