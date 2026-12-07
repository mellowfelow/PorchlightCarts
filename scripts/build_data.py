# Builds data/products.json, data/brands.json and data/taxonomy.json.
# Run from the repo root after build_seo.py: python scripts/build_data.py
import csv, json, os, re
from collections import Counter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
path = lambda *p: os.path.join(ROOT, *p)
pages = {p["url"]: p for p in json.load(open(path("data", "pages.json"), encoding="utf-8"))}
slug = lambda t: re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

BRANDS = [  # name, slug, volume for "<brand> golf cart", refreshed KD, internal notice
 ("Club Car", "club-car", 14800, 28, None), ("E-Z-GO", "ezgo", 12100, 25, None), ("Yamaha", "yamaha", 8100, 26, None),
 ("Denago", "denago", 6600, 12, "NHTSA recall 26V-381 (missing pedestrian warning sound) covers certain Nomad, Rover and Scout vehicles. Check VINs at nhtsa.gov/recalls."),
 ("Evolution", "evolution", 4400, 3, "A dealer source says Evolution stopped making LSVs. Not confirmed: ask the manufacturer before labeling any model street-legal."),
 ("Kandi", "kandi", 3600, 16, None),
 ("ICON", "icon", 2900, 50, "US Customs duty-evasion case EAPA 8247; no final determination found. Check status with your supplier."),
 ("Bintelli", "bintelli", 2400, 31, None), ("DACH", "dach", 1900, 14, None), ("Epic", "epic", 1900, 8, None), ("MadJax", "madjax", 1900, 12, None),
 ("Cushman", "cushman", 1600, 14, None), ("GEM", "gem", 1600, 14, None), ("Tomberlin", "tomberlin", 1000, 2, None), ("Star EV", "star-ev", 880, 6, None),
]
bslug = {b[0]: b[1] for b in BRANDS}

# Only facts shown by the product name or the research. Missing = confirm from the maker's spec sheet.
SEATS = {"Onward 2 Passenger": 2, "Onward 4": 4, "Onward 6": 6, "RXV 2": 2, "RXV 4": 4, "Liberty 4": 4, "Express 6": 6, "Kruiser 4Pro": 4,
 "Kruiser 6Pro": 6, "i40": 4, "i60LX": 6, "Beyond 4": 4, "Nexus Gen2 4": 4, "Nexus Gen2 6": 6, "Falcon 2+2": 4, "E40FX": 4, "E60FX": 6,
 "Shuttle 2+2": 4, "D5 Ranger 4": 4, "GEM e2": 2, "GEM e4": 4, "GEM e6": 6, "E-Merge E2": 2, "E-Merge E4": 4, "Capella 2+2": 4}
# Street-legal only where the listing name or the recall record shows an LSV. Confirm by VIN.
LSV = ("Club Car Onward 4 Forward LSV", "Bintelli 2027 Beyond 4", "Denago Nomad", "Denago Rover")
POWER = {"Gas": "gas", "Lithium": "electric-lithium", "Electric AGM": "electric-agm", "Electric": "electric"}

products = []
for r in csv.DictReader(open(path("docs", "research", "product-catalog.csv"), encoding="utf-8")):
    brand, name = r["brand"], r["product"]
    full = f"{brand} {name}"
    seats = int(r["seats"]) if r["seats"].isdigit() else next((v for k, v in SEATS.items() if k in full), None)
    power = POWER.get(r["power"])
    lsv = True if any(full.startswith(k) for k in LSV) else None
    use = {"Utility": "utility", "Commercial Shuttle": "commercial-shuttle", "Personal": "personal"}.get(r["category"])
    raw = r["price_usd"]
    single = int(raw) if raw.isdigit() else None
    price_range = [int(x) for x in raw.split("-")] if "-" in raw else None
    ptype, note = r["price_type"], r["note"]
    maker = ptype.startswith(("Manufacturer", "Brand golf cart site")) and "not confirmed" not in ptype
    disputed = any(w in note.lower() for w in ("conflict", "unclear", "shows"))
    if single is None: status = "needs-your-price"
    elif maker and not disputed: status = "researched-maker-price"
    else: status = "confirm-with-your-price-sheet"
    cats = [f"/brands/{bslug[brand]}/", "/golf-carts/"]
    if seats in (2, 4, 6): cats.append(f"/golf-carts/{seats}-seater/")
    if power: cats.append("/golf-carts/gas/" if power == "gas" else "/golf-carts/electric/")
    if lsv: cats.append("/golf-carts/street-legal/")
    if use == "utility": cats.append("/golf-carts/utility/")
    products.append(dict(id=slug(full), url=f"/golf-carts/{bslug[brand]}/{slug(name)}/", brand=brand, brand_slug=bslug[brand],
        name=name, condition="new", seats=seats, power=power, use=use, street_legal_lsv=lsv,
        price=dict(your_price_usd=int(r["your_price_usd"]) if r["your_price_usd"].strip() else None, research_price_usd=single, research_range_usd=price_range, currency="USD", status=status,
                   research_price_type=ptype, source_url=r["source_url"] or None),
        categories=cats, images=[], internal_note=note or None))
assert len({p["url"] for p in products}) == len(products)
assert all(c in pages for p in products for c in p["categories"])

brands = []
for rank, (name, s, vol, kd, notice) in enumerate(BRANDS, 1):
    ids = [p["id"] for p in products if p["brand"] == name]
    assert ids, name
    brands.append(dict(rank_by_search_demand=rank, name=name, slug=s, url=f"/brands/{s}/", search_volume=vol, kd=kd,
        owner_authorized="owner says they are an authorized seller; confirm for this brand",
        accessories_page=f"/shop/fits/{s}/" if f"/shop/fits/{s}/" in pages else None, products=ids, internal_notice=notice))
assert sum(len(b["products"]) for b in brands) == len(products)

def node(label, url=None, children=None):
    d = {"label": label}
    if url: d["url"] = url
    if url in pages: d["primary_keyword"] = pages[url]["primary_keyword"]
    if children: d["children"] = children
    return d

nav = [
 node("Home", "/"),
 node("Golf Carts", "/golf-carts/", [
   node("Used", "/golf-carts/used/"), node("Street-Legal (LSV)", "/golf-carts/street-legal/"), node("Utility", "/golf-carts/utility/"),
   node("By Seats", children=[node(f"{n} Seater", f"/golf-carts/{n}-seater/") for n in (2, 4, 6)]),
   node("By Power", children=[node("Electric", "/golf-carts/electric/"), node("Gas", "/golf-carts/gas/")])]),
 node("Brands", "/brands/", [node(b["name"], b["url"]) for b in brands]),
 node("Parts & Accessories", "/shop/", [
   node("Batteries & Charging", children=[node("Lithium Batteries", "/shop/batteries/lithium/"), node("Chargers", "/shop/chargers/")]),
   node("Wheels, Tires & Suspension", children=[node("Wheels & Tires", "/shop/wheels-tires/"), node("Lift Kits", "/shop/lift-kits/")]),
   node("Seating", "/shop/seats/"),
   node("Weather & Comfort", children=[node("Covers & Enclosures", "/shop/covers-enclosures/"), node("Windshields & Mirrors", "/shop/windshields-mirrors/"), node("Heating & Cooling", "/shop/comfort/")]),
   node("Lighting", "/shop/light-kits/"), node("Audio & Interior", "/shop/interior-audio/"),
   node("Shop by Cart Make", children=[node(pages[u]["name"], u) for u in pages if u.startswith("/shop/fits/")])]),
 node("Guides", "/blog/", [node(pages[u]["name"], u) for u in pages if u.startswith("/blog/")]),
 node("Support", children=[node(l, u) for l, u in (("FAQ", "/faq/"), ("About", "/about/"), ("Contact", "/contact/"), ("Shipping", "/shipping/"), ("Returns", "/returns/"), ("Warranty", "/warranty/"), ("Privacy", "/privacy/"), ("Terms", "/terms/"))]),
]
listed = set()
def walk(items):
    for n in items:
        if "url" in n: listed.add(n["url"])
        walk(n.get("children", []))
walk(nav)
assert not set(pages) - listed, set(pages) - listed

taxonomy = dict(
 navigation=nav,
 pages_without_keywords=sorted(listed - set(pages)),
 filters=dict(condition=["new", "used"], brand=[b["slug"] for b in brands], seats=[2, 4, 6],
              power=["electric", "electric-lithium", "electric-agm", "gas"], use=["personal", "utility", "commercial-shuttle"], street_legal_lsv=[True]),
 rules=["One URL per product; brand, seats, power, use and condition are filters.",
        "/golf-carts/ is the new-cart catalog. /golf-carts/used/ is the used catalog.",
        "Only pages listed in navigation are indexable collections. Canonicalize or noindex other filter combinations.",
        "Label a cart street-legal only if the maker certifies it as an LSV (17-digit VIN).",
        "null means unknown: hide the field until confirmed. Never guess.",
        "internal_note and internal_notice must never appear on the live site."],
 used_inventory=dict(status="to be organised later", url="/golf-carts/used/",
        extra_fields=["year", "mileage_or_hours", "battery_type", "battery_age", "condition_grade", "vin_last6", "photos", "your_price_usd", "sold"],
        future_pages_when_stock_exists=["used electric golf carts", "used gas golf carts", "used Club Car golf carts"]))

for fname, obj in (("products", products), ("brands", brands), ("taxonomy", taxonomy)):
    json.dump(obj, open(path("data", f"{fname}.json"), "w", encoding="utf-8"), indent=1)
print(len(products), "products", len(brands), "brands", dict(Counter(p["price"]["status"] for p in products)))
print("seats unknown", sum(p["seats"] is None for p in products), "power unknown", sum(p["power"] is None for p in products))
print("pages without keywords", taxonomy["pages_without_keywords"])
