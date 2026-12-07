# Product Gap Analysis: US golf cart shop
Generated 2026-12-01. With no live site, every page is a gap: 15 brand pages and 26 home or category pages.

**Demand signal** is the sum of refreshed volumes in a cluster. Variants overlap, so use it to compare priorities, not to forecast traffic. No revenue estimate is given: there is no data for one.

## Priority matrix
| Gap | Type | URL | Primary | KD | Tier | Demand signal |
|---|---|---|---|---|---|---|
| Used carts | Category | `/golf-carts/used/` | used golf carts for sale | 12 | T1 | 51,280 |
| E-Z-GO | Brand | `/brands/ezgo/` | ezgo golf cart | 25 | T1 | 41,170 |
| Lithium batteries | Accessory | `/shop/batteries/lithium/` | lithium golf cart batteries | 18 | T1 | 38,300 |
| Electric carts | Category | `/golf-carts/electric/` | electric golf carts for sale | 18 | T1 | 30,690 |
| Denago | Brand | `/brands/denago/` | denago golf carts | 8 | T1 | 19,380 |
| Street-legal carts | Category | `/golf-carts/street-legal/` | street legal golf cart | 18 | T1 | 14,490 |
| Gas carts | Category | `/golf-carts/gas/` | gas golf cart | 22 | T1 | 13,460 |
| Chargers | Accessory | `/shop/chargers/` | golf cart battery charger | 15 | T1 | 11,300 |
| Covers and enclosures | Accessory | `/shop/covers-enclosures/` | golf cart cover | 17 | T1 | 10,320 |
| 6-seaters | Category | `/golf-carts/6-seater/` | 6 seater golf cart | 16 | T1 | 10,040 |
| Lift kits | Accessory | `/shop/lift-kits/` | golf cart lift kits | 11 | T1 | 8,770 |
| Bintelli | Brand | `/brands/bintelli/` | bintelli golf carts | 19 | T1 | 7,870 |
| Kandi | Brand | `/brands/kandi/` | kandi golf cart | 16 | T1 | 7,760 |
| Seats | Accessory | `/shop/seats/` | golf cart seat covers | 8 | T1 | 7,510 |
| 4-seaters | Category | `/golf-carts/4-seater/` | 4 seater golf cart | 20 | T1 | 7,320 |
| Epic | Brand | `/brands/epic/` | epic golf cart | 8 | T1 | 7,300 |
| DACH | Brand | `/brands/dach/` | dach golf carts | 17 | T1 | 6,380 |
| Fits E-Z-GO | Accessory | `/shop/fits/ezgo/` | ezgo golf cart parts | 12 | T1 | 6,160 |
| Heating and cooling | Accessory | `/shop/comfort/` | golf cart heater | 15 | T1 | 6,100 |
| Audio and interior | Accessory | `/shop/interior-audio/` | golf cart speakers | 10 | T1 | 5,250 |
| Windshields and mirrors | Accessory | `/shop/windshields-mirrors/` | golf cart windshield | 17 | T1 | 5,150 |
| New carts (shop all new) | Category | `/golf-carts/` | new golf carts for sale | 25 | T1 | 5,080 |
| Utility carts | Category | `/golf-carts/utility/` | utility golf carts for sale | 13 | T1 | 4,380 |
| Cushman | Brand | `/brands/cushman/` | cushman golf cart | 14 | T1 | 3,480 |
| MadJax | Brand | `/brands/madjax/` | madjax golf cart | 12 | T1 | 3,160 |
| GEM | Brand | `/brands/gem/` | gem golf cart | 14 | T1 | 2,740 |
| 2-seaters | Category | `/golf-carts/2-seater/` | 2 seater golf cart | 19 | T1 | 2,230 |
| Tomberlin | Brand | `/brands/tomberlin/` | tomberlin golf cart | 2 | T1 | 2,200 |
| Fits Yamaha | Accessory | `/shop/fits/yamaha/` | yamaha golf cart accessories | 21 | T1 | 1,950 |
| Star EV | Brand | `/brands/star-ev/` | star ev golf cart | 6 | T1 | 1,790 |
| Light kits | Accessory | `/shop/light-kits/` | golf cart light kit | 11 | T1 | 1,790 |
| Fits Club Car | Accessory | `/shop/fits/club-car/` | club car golf cart accessories | 16 | T1 | 1,520 |
| Fits Evolution | Accessory | `/shop/fits/evolution/` | evolution golf cart accessories | 13 | T1 | 1,460 |
| Fits Denago | Accessory | `/shop/fits/denago/` | denago golf cart accessories | 8 | T1 | 1,160 |
| Carts for sale | Category | `/` | golf carts for sale | 26 | T2 | 204,690 |
| Club Car | Brand | `/brands/club-car/` | club car golf cart | 28 | T2 | 31,700 |
| Yamaha | Brand | `/brands/yamaha/` | yamaha golf cart | 26 | T2 | 25,870 |
| Accessories hub | Accessory | `/shop/` | golf cart accessories | 37 | T2 | 23,700 |
| Wheels and tires | Accessory | `/shop/wheels-tires/` | golf cart tires | 29 | T2 | 23,100 |
| Evolution | Brand | `/brands/evolution/` | evolution golf carts | 31 | T2 | 22,410 |
| ICON | Brand | `/brands/icon/` | icon golf carts | 35 | T2 | 11,100 |

## What each type needs before launch
- **Cart category pages:** show prices; confirm dealer licensing for each sales state; LSV label only on certified vehicles. Checkout or enquiry is still to be decided.
- **Brand pages:** the owner is an authorized seller. Confirm which brands that covers before using dealer wording, logos or photos. Prices come from `data/products.json`. Check the Denago recall, the ICON customs case and the Evolution LSV claim noted in the research report.
- **Accessory pages:** a supplier, real stock, fitment data (make, model, year), shipping and return policy. No accessory supplier or brand has been researched yet.
- **Used carts:** confirmed. Used inventory will be organised later using the same product fields with `condition: used`.

## Competitor and brand opportunities
Comparison posts can use stocked brand names, based on facts you can source. Accessory-maker searches seen: SteelEng, MadJax, Classic Accessories, MGI.

## 2026-12-07 update — Shop-by-Make brand compatibility gap (Semrush refresh)

Taxonomy audit (`data/taxonomy.json`) confirms `/shop/fits/` currently covers only **5 of the site's 15 real brands** (Club Car, E-Z-GO, Yamaha, Evolution, Denago — matching `data/products.json`'s 15 distinct brands: Bintelli, Club Car, Cushman, DACH, Denago, E-Z-GO, Epic, Evolution, GEM, ICON, Kandi, MadJax, Star EV, Tomberlin, Yamaha). Fresh Semrush data (refreshed 2026-12-07) on the "golf cart accessories" seed surfaces distinct, real search volume for 4 of the 10 missing brands — these are genuine page-worthy gaps, not just a data-completeness nicety:

| Brand | New `/shop/fits/` page | Primary keyword | Vol | KD | Priority |
|---|---|---|---|---|---|
| ICON | `/shop/fits/icon/` | icon golf cart accessories | 480 | 4 | **T1 — build now** |
| Kandi | `/shop/fits/kandi/` | kandi golf cart accessories | 390 | 3 | **T1 — build now** |
| DACH | `/shop/fits/dach/` | dach golf cart accessories (+ dach apollo variant, 110 vol) | 170+110 | 0/9 | **T1 — build now** |
| Bintelli | `/shop/fits/bintelli/` | bintelli golf cart accessories | 170 | 7 | **T1 — build now** |
| Epic | `/shop/fits/epic/` | epic golf cart accessories | 260 | 0 | T2 — build, lower urgency |
| Star EV | `/shop/fits/star-ev/` | — no distinct volume surfaced this pull | — | — | T3 — build for compatibility-filter completeness only, no dedicated SEO push |
| Cushman | `/shop/fits/cushman/` | — no distinct volume surfaced this pull | — | — | T3 — same as above |
| Tomberlin | `/shop/fits/tomberlin/` | — no distinct volume surfaced this pull | — | — | T3 — same as above |
| GEM | `/shop/fits/gem/` | — no distinct volume surfaced this pull | — | — | T3 — same as above |
| MadJax | not applicable | MadJax is itself a parts/accessories brand (appeared as a modifier, "madjax golf cart accessories," Vol 210 KD 18), not a cart-make needing a fitment page | — | — | — |

**Recommendation:** Expand "Shop by Cart Make" from 5 to 9 brand pages now (add ICON, Kandi, DACH, Bintelli — all T1, all real measured demand), and add the remaining 4 brands (Epic, Star EV, Cushman, Tomberlin, GEM) as lower-priority fitment pages so every product's compatibility data model covers all 15 brands even where dedicated SEO content isn't yet justified by volume. This also unblocks the standing instruction to "ensure all the parts and accessories are compatible to all the products on the website" — every accessory SKU's fitment field should be able to reference any of the 15 brands, not just the 5 with pages today.

**Compatibility data model note:** since `data/products.json` has no accessory products yet, when Parts & Accessories SKUs are built out each should carry a `compatible_brands: []` field listing the subset of the 15 brand slugs it fits (mirroring `filters.brand` in `data/taxonomy.json`), rather than relying solely on which `/shop/fits/` page it's linked from — a battery or lift kit is commonly cross-brand-compatible, and the taxonomy's brand pages are a navigation/SEO convenience, not the fitment source of truth.

## 2026-12-07 update — Missing product line: rear seat / flip kits

The `/shop/seats/` keyword cluster (see `keyword-map.md` Cluster 6) surfaces real, filtered (non-vehicle-config) demand for **golf cart rear seat / back seat kits** — "golf cart back seat" (1,900 vol, KD 12) and "golf cart rear seat" (1,900 vol, KD 12), combined ~3,800 volume at an easy difficulty. This reads as demand for a kit that adds a rear-facing flip seat to a 2-seat cart (converting it to effectively 4-seat), not just seat-cover replacement fabric. No such product type exists yet in `data/products.json` (seating-category items aren't populated). Flag as a genuine product-gap for whoever sources the first Parts & Accessories SKUs: a rear seat/flip kit (per major brand: Club Car, E-Z-GO, Yamaha at minimum, where aftermarket kits commonly exist) should be an early addition to `/shop/seats/`, not just seat covers.

## llms.txt priority map
- **P1:** `/`, `/golf-carts/street-legal/`, `/shop/`, `/blog/street-legal-golf-cart-rules/`
- **P2:** cart and accessory category pages, brand pages with verified data
- **P3:** other guides, FAQ
- **Exclude:** cart, checkout, account, search results, filter URLs, everything in `docs/`
