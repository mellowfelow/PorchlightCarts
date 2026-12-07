# Source of truth for the keyword plan. Run from the repo root: python scripts/build_seo.py
import csv, os, io, json, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs")
DATA = os.path.join(ROOT, "data")
os.makedirs(OUT, exist_ok=True); os.makedirs(DATA, exist_ok=True)
B = "Porchlight Carts"

# (cluster, url, page type, intent, [primary first]; each "keyword:volume:kd")
# (cluster, url, page type, intent, 'keyword:volume:kd|...'); first = primary; '*' = value not refreshed
C = [
("Carts for sale", "/", "Homepage", "Transactional", "golf carts for sale:49500:26|golf cart for sale:22200:36|golf cart:90500:29|cheap golf carts for sale:1300:17|golf carts for sale nearby:1000:23|golf carts:27100:57|golf cart store:4400:65|golf carts near me:8100:62|golf cart shop:590:50"),
("New carts (shop all new)", "/golf-carts/", "Category", "Transactional", "new golf carts for sale:2400:25|new golf carts for sale near me:1000:20|golf cart for sale new:720:12|new golf cart for sale:480:17|golf carts new for sale:480:4"),
("2-seaters", "/golf-carts/2-seater/", "Category", "Transactional", "2 seater golf cart:880:19|2 seater golf cart for sale:390:4|2 passenger golf carts for sale:480:4|2 seat golf cart:480:17*"),
("Utility carts", "/golf-carts/utility/", "Category", "Transactional", "utility golf carts for sale:1300:13|utility golf cart:1300:24|utility golf carts:1300:40|utility golf carts for sale near me:480:26"),
("About", "/about/", "Company", "Navigational", "golf cart dealer:4400:50|golf cart dealers:6600:60"),
("Contact", "/contact/", "Company", "Navigational", "golf cart sales near me:9900:39|golf cart dealers near me:9900:49|golf cart dealer near me:4400:48"),
("Electric carts", "/golf-carts/electric/", "Category", "Transactional", "electric golf carts for sale:6600:18|golf carts for sale electric:2400:34|electric golf cart for sale:1300:33|lithium golf carts for sale:590:0|electric golf cart:9900:42|electric golf carts:9900:49"),
("Street-legal carts", "/golf-carts/street-legal/", "Category", "Transactional", "street legal golf cart:6600:18|street legal golf carts:5400:15|street legal golf carts for sale:1900:11|street legal golf carts for sale near me:590:5"),
("Gas carts", "/golf-carts/gas/", "Category", "Transactional", "gas golf cart:4400:22|gas golf carts for sale:3600:36|gas golf carts for sale near me:1900:20|gas powered golf carts for sale:1300:7|gas golf cart for sale:1300:5|gasoline golf carts for sale:480:10|new gas golf carts for sale:480:20"),
("6-seaters", "/golf-carts/6-seater/", "Category", "Transactional", "6 seater golf cart:6600:16|6 seater golf cart for sale:1600:2|6 passenger golf carts for sale:880:1|6 person golf cart for sale:480:3|6 seat golf cart for sale:480:4"),
("4-seaters", "/golf-carts/4-seater/", "Category", "Transactional", "4 seater golf cart:3600:20|4 seater golf carts for sale:1300:6|4 passenger golf carts for sale:720:13|4 seater golf cart for sale:720:13|4 seat golf carts for sale:590:13|4 person golf carts for sale:390:5"),
("Used carts", "/golf-carts/used/", "Category", "Transactional", "used golf carts for sale:18100:12|used golf carts:9900:8|used golf cart:6600:16|used golf carts for sale near me:6600:3|used golf cart for sale:2900:18|used golf cart for sale near me:2400:25|used golf carts near me for sale:1900:15|used electric golf carts for sale:1000:11|used gas golf carts for sale:1000:5|used club car golf carts for sale:880:8"),
("Club Car", "/brands/club-car/", "Brand", "Navigational", "club car golf cart:14800:28|club car golf carts:9900:24|club car golf carts for sale:5400:21|club car golf cart for sale:720:18|club car golf carts for sale near me:880:29"),
("E-Z-GO", "/brands/ezgo/", "Brand", "Navigational", "ezgo golf cart:12100:25|ezgo golf carts:9900:13|ez go golf cart:6600:15|ez go golf carts:4400:23|ez go golf carts for sale:1300:8|ezgo golf cart for sale:880:8|ez go golf carts for sale near me:590:7|golf cart ez go:5400:43"),
("Yamaha", "/brands/yamaha/", "Brand", "Navigational", "yamaha golf cart:8100:26|yamaha golf carts:6600:8|yamaha golf carts for sale:4400:15|for sale yamaha golf cart:4400:10|yamaha golf cart for sale:1300:14|yamaha gas golf cart for sale:590:11|yamaha golf carts for sale near me:480:3"),
("Denago", "/brands/denago/", "Brand", "Navigational", "denago golf carts:9900:8|denago golf cart:6600:12|denago golf carts for sale:480:2|denago golf cart reviews:2400:21"),
("Evolution", "/brands/evolution/", "Brand", "Navigational", "evolution golf carts:14800:31|evolution golf cart:4400:3|evolution golf carts for sale:1900:24|evolution golf cart for sale:720:2|evolution golf carts for sale near me:590:26"),
("ICON", "/brands/icon/", "Brand", "Navigational", "icon golf carts:6600:35|icon golf carts for sale:1600:14|icon golf cart:2900:50"),
("Bintelli", "/brands/bintelli/", "Brand", "Navigational", "bintelli golf carts:4400:19|bintelli golf cart:2400:31|bintelli golf carts for sale:480:5|bintelli golf cart reviews:590:8*"),
("Kandi", "/brands/kandi/", "Brand", "Navigational", "kandi golf cart:3600:16|kandi golf carts:2900:19|kandi golf cart reviews:1000:24|kandi kruiser golf cart:260:14"),
("DACH", "/brands/dach/", "Brand", "Navigational", "dach golf carts:3600:17|dach golf cart:1900:14|dach apollo golf cart:880:15*"),
("Epic", "/brands/epic/", "Brand", "Navigational", "epic golf cart:1900:8|epic golf carts for sale:1000:2|epic golf carts:4400:13*"),
("MadJax", "/brands/madjax/", "Brand", "Navigational", "madjax golf cart:1900:12|madjax golf carts:1000:22*|madjax ascent golf cart:260:9"),
("Cushman", "/brands/cushman/", "Brand", "Navigational", "cushman golf cart:1600:14|cushman golf carts for sale:1000:5|cushman golf carts:880:5"),
("GEM", "/brands/gem/", "Brand", "Navigational", "gem golf cart:1600:14|gem golf carts:880:21|gem golf cart for sale:260:5"),
("Tomberlin", "/brands/tomberlin/", "Brand", "Navigational", "tomberlin golf cart:1000:2|tomberlin golf carts for sale:480:12|tomberlin golf carts:720:5"),
("Star EV", "/brands/star-ev/", "Brand", "Navigational", "star ev golf cart:880:6|star ev golf carts:590:7|star ev golf carts for sale:320:5"),
("Accessories hub", "/shop/", "Category", "Commercial", "golf cart accessories:12100:37|golf cart accessories for sale:390:6|golf cart accessory:320:30|best golf cart accessories:320:16|cool golf cart accessories:260:20|accessories for golf carts:590:41|golf cart parts:8100:79|golf cart parts and accessories:880:60|golf carts accessories:480:42|custom golf cart accessories:260:42"),
("Lithium batteries", "/shop/batteries/lithium/", "Category", "Commercial", "lithium golf cart batteries:6600:18|golf cart lithium battery:2900:22|golf cart batteries:22200:43|golf cart battery:6600:41"),
("Chargers", "/shop/chargers/", "Category", "Commercial", "golf cart battery charger:5400:15|golf cart charger:3600:12|36 volt golf cart charger:1300:12|club car golf cart charger:1000:3"),
("Wheels and tires", "/shop/wheels-tires/", "Category", "Commercial", "golf cart tires:9900:29|golf cart wheels and tires:4400:20|golf cart wheels:4400:17|golf cart rims:4400:21"),
("Lift kits", "/shop/lift-kits/", "Category", "Commercial", "golf cart lift kits:4400:11|golf cart lift kit:2900:11|yamaha golf cart lift kit:880:4|ezgo golf cart lift kit:590:8*"),
("Seats", "/shop/seats/", "Category", "Commercial", "golf cart seat covers:5400:8|golf cart rear seat:1900:4|yamaha golf cart seat cover:210:2*"),
("Covers and enclosures", "/shop/covers-enclosures/", "Category", "Commercial", "golf cart cover:4400:17|golf cart covers:3600:20|golf cart enclosure:720:26|golf cart enclosures:1600:13"),
("Windshields and mirrors", "/shop/windshields-mirrors/", "Category", "Commercial", "golf cart windshield:1900:17|golf cart mirrors:1300:14|windshields for golf carts:590:5|golf cart rear view mirror:880:12|golf cart side mirrors:480:9"),
("Audio and interior", "/shop/interior-audio/", "Category", "Commercial", "golf cart speakers:2400:10|golf cart steering wheel:1300:2|bluetooth speakers for golf cart:480:14|steering wheel for golf cart:590:2|golf cart steering wheel cover:480:14"),
("Heating and cooling", "/shop/comfort/", "Category", "Commercial", "golf cart heater:3600:15|a/c for golf cart:1300:8|electric golf cart heater:480:3|golf cart propane heater:720:17*"),
("Light kits", "/shop/light-kits/", "Category", "Commercial", "golf cart light kit:720:11|golf cart led light kit:590:20|golf cart light kits:480:7"),
("Fits E-Z-GO", "/shop/fits/ezgo/", "Category", "Commercial", "ezgo golf cart parts:3600:12|ezgo golf cart accessories:1300:26|ez go golf cart accessories:880:19|golf cart accessories ezgo:210:16|e-z-go golf cart accessories:170:24"),
("Fits Yamaha", "/shop/fits/yamaha/", "Category", "Commercial", "yamaha golf cart accessories:1300:21|golf cart accessories for yamaha:390:13|golf cart accessories yamaha:260:16"),
("Fits Club Car", "/shop/fits/club-car/", "Category", "Commercial", "club car golf cart accessories:1000:16|golf cart accessories for club car:260:24|golf cart accessories club car:260:21"),
("Fits Evolution", "/shop/fits/evolution/", "Category", "Commercial", "evolution golf cart accessories:1300:13|evolution golf carts accessories:90:13|evolution d5 golf cart accessories:70:0"),
("Fits Denago", "/shop/fits/denago/", "Category", "Commercial", "denago golf cart accessories:1000:8|denago golf carts accessories:90:0|denago golf cart accessories catalog:70:5"),
("Price guide", "/blog/golf-cart-prices/", "Blog", "Question", "how much is a golf cart:3600:20|how much does a golf cart cost:1900:16|how much are golf carts:1600:17|how much is a used golf cart:390:9|how much does golf cart cost:320:14"),
("Street-legal guide", "/blog/street-legal-golf-cart-rules/", "Blog", "Question", "are golf carts street legal:1000:20|what makes a golf cart street legal:720:10|can a golf cart be street legal:590:0|how to make a golf cart street legal:390:0|can you drive golf carts on the road:320:4|are golf carts street legal in florida:320:6"),
("License, title, VIN", "/blog/golf-cart-license-title-vin/", "Blog", "Question", "do golf carts have titles:1600:20|do golf carts have a title:1000:16|do you need license to drive a golf cart:720:2|how old to drive a golf cart:390:0|do golf carts have vin numbers:320:0"),
("Battery guide", "/blog/golf-cart-battery-guide/", "Blog", "Question", "how long do golf cart batteries last:1300:10|how much are golf cart batteries:1000:25|how to test golf cart batteries:480:3|how much do golf cart batteries cost:390:2|how to charge golf cart batteries:320:9|how long does it take a golf cart to charge:320:1"),
("Size and weight", "/blog/golf-cart-size-weight/", "Blog", "Question", "how much does a golf cart weigh:1600:7|how wide is a golf cart:1000:1|how long is a golf cart:590:5|how big is a golf cart:390:1"),
("Speed", "/blog/how-fast-do-golf-carts-go/", "Blog", "Question", "how fast does a golf cart go:720:1|how fast is a golf cart:320:21|how fast can golf carts go:260:9"),
("Insurance", "/blog/golf-cart-insurance/", "Blog", "Question", "do you need insurance on a golf cart:590:15|do golf carts need insurance:390:37|do i need golf cart insurance:390:26|golf cart insurance:4400:44"),
]

def tier(k): return "T1" if k <= 25 else ("T2" if k <= 40 else ("T3" if k <= 55 else "Above limit"))

rows, seen, urls, clusters = [], set(), set(), []
for name, url, ptype, intent, spec in C:
    kws = []
    for x in spec.split("|"):
        a_, b_, c_ = x.split(":")
        kws.append((a_, int(b_), int(c_.rstrip("*")), not c_.endswith("*")))
    assert url not in urls, url; urls.add(url)
    if url != "/about/": assert kws[0][2] <= 40, name
    sec = 0
    for i, (k, v, d, fresh) in enumerate(kws):
        assert k not in seen, k; seen.add(k)
        assert v >= 50, k
        if i == 0 and d <= 40: role = "Primary"
        elif d > 40: role = "Secondary (above engine KD limit)"  # owner-approved
        elif sec < 5: role = "Secondary"; sec += 1
        else: role = "LSI"
        rows.append(dict(cluster=name, url=url, page_type=ptype, intent=intent, keyword=k, volume=v, kd=d, tier=tier(d), role=role, refreshed="yes" if fresh else "no"))
    clusters.append((name, url, ptype, intent, [(k, v, d) for k, v, d, _ in kws]))
for n_, u_, p_, i_, k_ in clusters:
    if p_ != "Blog" and u_ != "/about/": assert len([r for r in rows if r["url"] == u_ and r["role"] != "Primary"]) >= 2, u_
assert len([c for c in clusters if c[1] == "/"]) == 1

with open(f"{DATA}/keywords.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)

def trim(t, n):
    return t if len(t) <= n else None

def first(opts, n):
    for o in opts:
        if len(o) <= n: return o
    return opts[-1][:n]

def cap(k):
    s = k.title()
    for a, b in (("Ezgo", "E-Z-GO"), ("Ez Go", "E-Z-GO"), ("A/C", "AC"), ("Dach", "DACH"), ("Gem ", "GEM "), ("Icon", "ICON"), ("Ev ", "EV "), ("Vin ", "VIN ")):
        s = s.replace(a, b)
    return s

def meta(k, ptype):
    if ptype == "Blog":
        opts = [f"{cap(k)}? Read a plain-English answer for US buyers, what to check before you spend money, and where to confirm the rules. Read the guide.",
                f"{cap(k)}? A plain-English answer for US golf cart buyers, what to check first, and where to confirm details. Read the guide."]
    elif ptype == "Brand":
        opts = [f"{cap(k)} models for US buyers. Compare seats, power options and prices, and check key notices before you buy. View models today.",
                f"{cap(k)} guide for US buyers. Compare models, seats, power options and prices before you buy. View models today."]
    elif ptype == "Company":
        if k == "golf cart dealer":
            return "About Porchlight Carts, a golf cart dealer for US buyers of new and used carts. See who we are, what we sell and how to reach our team today."
        return "Contact Porchlight Carts with golf cart sales questions about new and used carts, prices, availability and support. Send our team a message today."
    elif url_is_cart(k):
        opts = [f"{cap(k)}: compare models by seats, power and brand. See prices and check street-legal status before you buy. Browse carts today.",
                f"{cap(k)}: compare seats, power and brands, see prices and check street-legal status. Browse carts today."]
    else:
        opts = [f"{cap(k)} for popular cart makes. Check fitment by make, model and year, compare options and review shipping and returns. Shop now.",
                f"{cap(k)}: check fitment by make, model and year, compare options, and review shipping and return details. Shop now."]
    for o in opts:
        if 130 <= len(o) <= 155: return o
    o = min(opts, key=len)
    while len(o) < 130: o += " View options."
    if len(o) > 155:
        o = o[:150].rsplit(" ", 1)[0] + "."
    return o

CART = set()
def url_is_cart(k): return k in CART
for n, u, p, i, kws in clusters:
    if u == "/" or u.startswith("/golf-carts/"): CART.add(kws[0][0])

HOOK = {
 "/golf-carts/street-legal/": "A street-legal golf cart sold as a low-speed vehicle (LSV) tops out above 20 mph and no higher than 25 mph and must meet federal LSV equipment rules. State rules also apply.",
 "/blog/street-legal-golf-cart-rules/": "A standard golf cart is not automatically street-legal. Federal low-speed vehicle rules cover carts that go over 20 mph and up to 25 mph, and state and local rules add to them.",
}

total = {u: sum(v for _, v, _ in k) for _, u, _, _, k in clusters}
count_t = {t: sum(1 for r in rows if r["tier"] == t) for t in ("T1", "T2", "T3", "Above limit")}
not_fresh = sum(r["refreshed"] == "no" for r in rows)
m = io.StringIO()
m.write(f"""# Keyword Map: {B} , US market
Generated: 2026-12-01. Mode A (pre-build). Every URL below is proposed; there is no live site yet.

**Data:** Keyword Magic Tool and Bulk Analysis on the user's Semrush link (`2.semrush.com.in`), US database, refreshed 2026-12-01. {not_fresh} keywords are marked `refreshed=no` in `data/keywords.csv` and need a refresh before you rely on them. KD can differ by a few points between refreshes.

**Owner decisions:** Porchlight Carts sells new and used carts as an authorized seller and shows prices. Keywords above the engine's KD limit are used as secondaries only.

- Keywords assigned: {len(rows)} (T1 {count_t['T1']}, T2 {count_t['T2']}, T3 {count_t['T3']}, above limit {count_t['Above limit']})
- Clusters and pages: {len(clusters)} (all new)
- Single-keyword brand or category clusters are minimal clusters flagged for expansion.

## Allocation table
| Cluster | Primary keyword | Vol | KD | Tier | Intent | URL | Page type | FAQ schema |
|---|---|---|---|---|---|---|---|---|
""")
for n, u, p, i, k in clusters:
    kw, v, d = k[0]
    flag = " (expand)" if len(k) == 1 else ""
    m.write(f"| {n}{flag} | {kw} | {v:,} | {d} | {tier(d)} | {i} | `{u}` | {p} | {'Yes, once answers are verified' if p=='Blog' or u in HOOK else 'No'} |\n")
m.write("\n## Per-page on-page requirements\nAdd shipping, price or dealer claims only when they are true.\n")
for n, u, p, i, k in clusters:
    kw = k[0][0]
    sec = [r["keyword"] + ("" if r["role"] == "Secondary" else f" (KD {r['kd']})") for r in rows if r["url"] == u and r["role"].startswith("Secondary")]
    lsi = [r["keyword"] for r in rows if r["url"] == u and r["role"] == "LSI"]
    title = first([f"{cap(kw)} | {B}", cap(kw)], 60)
    if u == "/about/": title, h1 = f"About {B}", f"About {B}"
    elif u == "/contact/": title, h1 = f"Contact {B}", f"Contact {B}"
    elif p == "Blog": h1 = f"{cap(kw)}?"
    elif u.startswith("/shop"): h1 = f"{cap(kw)}: Shop by Fit"
    else: h1 = f"{cap(kw)}: Compare Models"
    if u == "/": out = "/golf-carts/electric/, /golf-carts/street-legal/, /shop/"; inn = "All brand, category and guide pages (header and breadcrumbs)"
    elif p == "Brand": out = "/golf-carts/street-legal/, /shop/"; inn = "/, matching /shop/fits/ page"
    elif p == "Blog": out = "/golf-carts/street-legal/, /shop/"; inn = "/, related category pages"
    elif u.startswith("/shop"): out = "/shop/, matching /brands/ page"; inn = "/shop/, product pages, guides"
    else: out = "/, /brands/club-car/, /brands/ezgo/"; inn = "/, brand pages, guides"
    schema = {"Blog": "Article + FAQPage", "Brand": "CollectionPage + BreadcrumbList", "Homepage": "Organization", "Company": "Organization", "Category": "CollectionPage + BreadcrumbList; Product + Offer on real products"}[p]
    m.write(f"""
### `{u}`
- **Title tag:** {title}
- **H1:** {h1}
- **Meta description:** {meta(kw, p)}
- **Primary:** {kw if u != '/about/' else 'brand name (no keyword within engine limits)'}
- **Secondary:** {', '.join(sec) or 'none yet'}
- **LSI/supporting:** {', '.join(lsi) or 'none'}{" (use \"near me\" terms only with a real service area)" if any("near" in x for x in sec + lsi) else ""}
- **Image alt:** {cap(kw)}: [model, color or detail shown]
- **Links out:** {out}
- **Links in:** {inn}
- **Speakable:** {'`.faq-answer-speakable`' if p=='Blog' or u in HOOK else 'N/A'}
- **Entities to name:** product type{', brand' if p=='Brand' or '/fits/' in u else ''}; add location only if you have one
- **Definition hook:** {HOOK.get(u, 'Write after facts for this page are verified.')}
- **Schema:** {schema}
""")

m.write("""
## Excluded as off-niche for a store
Rental, repair, tour, push-cart and golf-bag searches, and unrelated terms returned by the seed.

## Cannibalisation check
Each URL has exactly one cluster and no keyword is assigned twice (checked by the build script). `/golf-carts/` is the new-cart catalog and `/golf-carts/used/` the used one. Watch `/` against both, and the `/brands/` pages against their `/shop/fits/` pages: keep carts on brand pages and parts on fitment pages.
""")
open(f"{OUT}/keyword-map.md", "w", encoding="utf-8").write(m.getvalue())

pages = []
for n, u, p, i, k in clusters:
    block = m.getvalue().split(f"\n### `{u}`\n", 1)[1].split("\n### `", 1)[0].split("\n## ", 1)[0]
    f_ = dict(re.findall(r"- \*\*(.+?):\*\* (.*)", block))
    pages.append(dict(url=u, name=n, type=p, intent=i, title=f_["Title tag"], h1=f_["H1"], meta_description=f_["Meta description"], schema=f_["Schema"],
        primary_keyword=None if u == "/about/" else k[0][0],
        keywords=[{x: r[x] for x in ("keyword", "volume", "kd", "role", "refreshed")} for r in rows if r["url"] == u]))
json.dump(pages, open(f"{DATA}/pages.json", "w", encoding="utf-8"), indent=1)

# Blog queue and calendar
blog_info = {
 "/blog/golf-cart-prices/": ("Article + FAQPage","1500","Guide","Bottom","New cart starting prices by brand; What changes the price; New vs used; Fees to ask about","/golf-carts/electric/, /brands/club-car/"),
 "/blog/street-legal-golf-cart-rules/": ("Article + FAQPage","3000","Pillar guide","Middle","What an LSV is; Required equipment; State rules (research each); Buying a certified LSV","/golf-carts/street-legal/"),
 "/blog/golf-cart-battery-guide/": ("Article + FAQPage","3000","Pillar guide","Middle","Lithium vs lead-acid; Lifespan (research); Charging safely; Testing","/shop/batteries/lithium/, /shop/chargers/"),
 "/blog/golf-cart-license-title-vin/": ("Article + FAQPage","1200","Explainer","Middle","VINs on LSVs; Titles by state (research); Driver rules by state (research)","/golf-carts/street-legal/"),
 "/blog/golf-cart-size-weight/": ("Article + FAQPage","1000","Explainer","Middle","Specs by model (from maker sheets); Garage and trailer fit","/golf-carts/6-seater/, /golf-carts/4-seater/"),
 "/blog/how-fast-do-golf-carts-go/": ("Article + FAQPage","900","Explainer","Top","Standard carts vs LSVs; Model top speeds (from maker sheets)","/golf-carts/street-legal/"),
 "/blog/golf-cart-insurance/": ("Article + FAQPage","1000","Explainer","Top","When cover may be required (research by state); Questions for an insurer","/golf-carts/street-legal/"),
}
order = list(blog_info)
weeks = {order[0]:1, order[1]:4, order[2]:8, order[3]:5, order[4]:6, order[5]:10, order[6]:11}
extra_posts = [
 (9,"Denago Recall and Buyer Checks","are denago golf carts good","/blog/denago-golf-cart-buyer-checks/","Bottom","900","T1"),
]
assert not [x for x in extra_posts if x[2] in seen]
cmap = {u: (n, k) for n, u, p, i, k in clusters}
cal = []
for u, (schema, wc, typ, funnel, outline, links) in blog_info.items():
    k = cmap[u][1][0]
    cal.append((weeks[u], cap(k[0]) + "?", k[0], u, funnel, wc, tier(k[2]), schema))
for w_, t, kw, u, f_, wc, tr in extra_posts:
    cal.append((w_, t, kw, u, f_, wc, tr, "Article"))
cal.sort()
b = io.StringIO()
b.write(f"# Blog Plan: {B} , US\nGenerated 2026-12-01. {len(cal)} posts: 2 pillars, {len(cal)-2} standard.\n\n**Rule:** publish no figure, law or safety claim until it is checked against the maker or agency source.\n\n## 12-week calendar\n| Week | Title | Primary keyword | Funnel | Tier | Words | Schema |\n|---|---|---|---|---|---|---|\n")
for w_, t, kw, u, f_, wc, tr, s in cal:
    b.write(f"| {w_} | {t} | {kw} | {f_} | {tr} | {wc} | {s} |\n")
b.write("\n## Briefs\n")
for u, (schema, wc, typ, funnel, outline, links) in blog_info.items():
    k = cmap[u][1]
    b.write(f"""
### {cap(k[0][0])}?
- **Slug / week / type:** `{u}` / week {weeks[u]} / {typ}, {wc} words, {funnel} of funnel, {tier(k[0][2])}
- **Title tag:** {first([cap(k[0][0]) + '? | ' + B, cap(k[0][0]) + '?'],60)}
- **Meta:** {meta(k[0][0],'Blog')}
- **Primary:** {k[0][0]} ({k[0][1]:,} / KD {k[0][2]})
- **Secondary:** {', '.join(x[0] for x in k[1:6]) or 'none'}
- **H2 outline:** {outline}; FAQ; Next step
- **Links to:** {links}. **Linked from:** homepage guides block and those pages
- **CTA:** View matching products and prices
- **Images:** one comparison or diagram image and one product image you have rights to; alt text "{cap(k[0][0])}: [what is shown]"
- **FAQ:** use the secondary questions above, 40-65 words each, after verification
- **Schema:** {schema}
""")
for w_, t, kw, u, f_, wc, tr in extra_posts:
    b.write(f"""
### {t}
- **Slug / week:** `{u}` / week {w_}, {wc} words, {f_} of funnel, {tr}
- **Title tag:** {first([t + ' | ' + B, t, t[:60]],60)}
- **Primary:** {kw}
- **H2 outline:** Who it is for; Options compared; Fit and compatibility; What to check before buying; FAQ
- **Links:** matching category page and `/shop/`; link back from that category
- **CTA:** Shop the matching category
- **Images:** product photos you have rights to, with descriptive alt text
- **Schema:** Article
- **Note:** single-keyword post; add related questions when found. Verify recall facts at nhtsa.gov before publishing
""")
b.write("\n## Linking\nStreet-legal pillar links to license/VIN, speed and insurance posts, which link back. Battery pillar links to the battery and charger categories. Every post links to one category.\n")
open(f"{OUT}/blog-plan.md", "w", encoding="utf-8").write(b.getvalue())

q = io.StringIO()
q.write("# keyword-cluster.txt: US golf cart shop\n# Place in docs/. Never in public/. Columns: status, keyword, URL, intent, tier, words, schema\n")
for w_, t, kw, u, f_, wc, tr, s in cal:
    q.write(f"[UNUSED]\t{kw}\t{u}\t{'Informational' if u in blog_info else 'Commercial'}\t{tr}\t{wc}w\t{s}\n")
open(f"{OUT}/keyword-cluster.txt", "w", encoding="utf-8").write(q.getvalue())

# Product gaps
g = io.StringIO()
cats = [c for c in clusters if c[2] not in ("Blog", "Company")]
g.write(f"""# Product Gap Analysis: US golf cart shop
Generated 2026-12-01. With no live site, every page is a gap: {sum(1 for c in cats if c[2]=='Brand')} brand pages and {sum(1 for c in cats if c[2]!='Brand')} home or category pages.

**Demand signal** is the sum of refreshed volumes in a cluster. Variants overlap, so use it to compare priorities, not to forecast traffic. No revenue estimate is given: there is no data for one.

## Priority matrix
| Gap | Type | URL | Primary | KD | Tier | Demand signal |
|---|---|---|---|---|---|---|
""")
for n, u, p, i, k in sorted(cats, key=lambda c: (tier(c[4][0][2]), -total[c[1]])):
    kind = "Brand" if p == "Brand" else ("Accessory" if u.startswith("/shop") else "Category")
    g.write(f"| {n} | {kind} | `{u}` | {k[0][0]} | {k[0][2]} | {tier(k[0][2])} | {total[u]:,} |\n")
g.write("""
## What each type needs before launch
- **Cart category pages:** show prices; confirm dealer licensing for each sales state; LSV label only on certified vehicles. Checkout or enquiry is still to be decided.
- **Brand pages:** the owner is an authorized seller. Confirm which brands that covers before using dealer wording, logos or photos. Prices come from `data/products.json`. Check the Denago recall, the ICON customs case and the Evolution LSV claim noted in the research report.
- **Accessory pages:** a supplier, real stock, fitment data (make, model, year), shipping and return policy. No accessory supplier or brand has been researched yet.
- **Used carts:** confirmed. Used inventory will be organised later using the same product fields with `condition: used`.

## Competitor and brand opportunities
Comparison posts can use stocked brand names, based on facts you can source. Accessory-maker searches seen: SteelEng, MadJax, Classic Accessories, MGI.

## llms.txt priority map
- **P1:** `/`, `/golf-carts/street-legal/`, `/shop/`, `/blog/street-legal-golf-cart-rules/`
- **P2:** cart and accessory category pages, brand pages with verified data
- **P3:** other guides, FAQ
- **Exclude:** cart, checkout, account, search results, filter URLs, everything in `docs/`
""")
open(f"{OUT}/product-gaps.md", "w", encoding="utf-8").write(g.getvalue())
print(len(rows), "keywords", len(clusters), "pages", len(cal), "posts", count_t, "not refreshed", not_fresh)
