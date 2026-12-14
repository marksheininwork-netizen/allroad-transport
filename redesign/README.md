# allroad-transport.com — redesign

A new design for allroad-transport.com. Every original page is kept at the same address (`/`, `/Home`, `/About`,
`/Services`, `/services/sea|road|rail|multimodal|insurance`, `/Blog` and its 6 articles, `/Testimonials`, `/Contact`,
`/GetQuote`, `/TrackOrder`, and the Privacy, Terms, Cookie, Security and Accessibility pages), with the same words.
The layout and photos are new. The ALLROAD logo (and its favicon) is kept.

- Build: `python3 -I redesign/build.py` (writes `redesign/dist/`, which is what gets hosted).
  For a preview under a sub-path: `python3 -I redesign/build.py --base /allroad-transport`.
- `redesign/content/` holds the text of every original page; the build reads it from there.
- `redesign/kit/` is the shared page kit (header, footer, search, accessibility panel, styles) used by all the redesigned sites.
- Photos are free-licence Unsplash photos; `photo-credits.tsv` lists each one and its photographer.
- Contact and quote forms open the visitor's email program addressed to info@allroad-transport.com, as on the original.

Differences from the original, on purpose:
- **Track Order** no longer shows a made-up sample shipment (the original showed the same invented "AR-2024-00892,
  In Transit" result for any number typed). It now asks the visitor to contact the team for the status.
- **Write a Post** on the Blog is gone: it only saved posts in the visitor's own browser, so nobody else ever saw them.
- The Accessibility page says "the round button" instead of "eye icon", to match the new settings button.
- Addresses typed in another letter case (for example `/about`) still reach the right page through `404.html`.

The live site and DNS are unchanged. The exact copy stays on `main`.
