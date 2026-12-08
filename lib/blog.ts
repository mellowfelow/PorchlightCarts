import { getAllProducts } from './catalog';

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
  faq?: { q: string; a: string }[];
  ctaHref?: string;
  ctaLabel?: string;
}

function priceRangeLine(): string {
  const prices = getAllProducts()
    .filter((p) => p.productType === 'vehicle')
    .map((p) => p.displayPriceUsd)
    .filter((p): p is number => p !== null);
  if (prices.length === 0) {
    return 'Confirmed pricing is still being finalized across our current lineup — contact us for current figures.';
  }
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return `Confirmed listings in our current catalog range from about $${min.toLocaleString(
    'en-US'
  )} to $${max.toLocaleString('en-US')}, depending on the model and features — contact us for an exact quote.`;
}

// TODO: expand with owner-verified details before relying on this for SEO
export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'golf-cart-prices',
    title: 'How Much Does a Golf Cart Cost?',
    excerpt: 'What drives golf cart pricing, and the current range across our lineup.',
    category: 'Buying Guide',
    sections: [
      {
        heading: 'What affects the price',
        paragraphs: [
          'Golf cart pricing varies by brand, whether it runs on electric or gas power, seating capacity, and whether it is certified as a street-legal Low-Speed Vehicle (LSV). New carts from established manufacturers typically cost more than base models, and certified LSVs cost more than the same cart without DOT equipment.',
          priceRangeLine(),
        ],
      },
      {
        heading: 'Getting an accurate quote',
        paragraphs: [
          'Because pricing changes often and depends on current manufacturer sheets, the fastest way to get an accurate number for the model you want is to contact us directly.',
        ],
      },
    ],
  },
  {
    slug: 'street-legal-golf-cart-rules',
    title: 'Are Golf Carts Street Legal?',
    excerpt: 'The difference between a standard golf cart and a certified Low-Speed Vehicle (LSV).',
    category: 'Buying Guide',
    sections: [
      {
        heading: 'Golf cart vs. Low-Speed Vehicle',
        paragraphs: [
          'A standard golf cart is built for private property and golf courses, not public roads. A Low-Speed Vehicle (LSV) is a federally defined vehicle category under FMVSS 500, generally capable of 20–25 mph, that meets specific federal safety equipment requirements and is assigned a 17-digit VIN.',
          'We only describe a model as street-legal/LSV when the manufacturer has certified it as such — that certification, not the cart\'s general appearance, is what determines street-legal status.',
        ],
      },
      {
        heading: 'Rules vary by state and city',
        paragraphs: [
          'Even a certified LSV is subject to state and local rules — speed limit thresholds, registration, insurance, and where it may be driven all vary by jurisdiction. Confirm the requirements with your local DMV before driving any LSV on public roads.',
        ],
      },
    ],
  },
  {
    slug: 'golf-cart-license-title-vin',
    title: 'Do Golf Carts Have Titles and VINs?',
    excerpt: 'When a golf cart gets a VIN, and when it doesn\'t.',
    category: 'Buying Guide',
    sections: [
      {
        heading: 'Standard carts vs. certified LSVs',
        paragraphs: [
          'A standard golf cart used on private property generally does not carry a VIN or title. A certified Low-Speed Vehicle (LSV) does carry a 17-digit VIN, since it is built and equipped to meet federal motor vehicle safety standards for limited road use.',
        ],
      },
      {
        heading: 'Check with your local DMV',
        paragraphs: [
          'Titling, registration, and insurance requirements for LSVs are set at the state level and vary widely. Confirm the exact steps for your state before assuming a cart can be registered and driven on public roads.',
        ],
      },
    ],
  },
  {
    slug: 'golf-cart-battery-guide',
    title: 'Golf Cart Battery Guide: Lithium vs. Lead-Acid',
    excerpt: 'How the two main battery types compare on maintenance and lifespan.',
    category: 'Batteries & Tech',
    sections: [
      {
        heading: 'Lead-acid',
        paragraphs: [
          'Flooded lead-acid batteries are the traditional choice for golf carts. They require periodic watering and terminal maintenance, and their usable capacity declines as they age.',
        ],
      },
      {
        heading: 'Lithium (LiFePO4)',
        paragraphs: [
          'Lithium iron phosphate (LiFePO4) batteries are maintenance-free, lighter than an equivalent lead-acid bank, and generally rated for significantly more charge cycles. Exact range, weight, and cycle-life figures vary by manufacturer and pack size — check the specific model\'s spec sheet, or contact us, for confirmed numbers.',
        ],
      },
    ],
  },
  {
    slug: 'golf-cart-size-weight',
    title: 'How Much Does a Golf Cart Weigh?',
    excerpt: 'Why golf cart weight and dimensions vary by model.',
    category: 'Buying Guide',
    sections: [
      {
        heading: 'It depends on the model',
        paragraphs: [
          'Weight and dimensions vary by brand, seating capacity (2, 4, or 6 passengers), power type, and whether the cart includes additional equipment like a lift kit or LSV safety package. We list confirmed seat count and power type for each model, and will publish weight and dimension specs as they\'re confirmed with the manufacturer.',
        ],
      },
    ],
  },
  {
    slug: 'how-fast-do-golf-carts-go',
    title: 'How Fast Does a Golf Cart Go?',
    excerpt: 'Typical speed ranges for standard carts versus certified LSVs.',
    category: 'Buying Guide',
    sections: [
      {
        heading: 'Standard carts vs. LSVs',
        paragraphs: [
          'Most standard golf carts top out in the 15–19 mph range. A certified Low-Speed Vehicle (LSV) is generally capable of 20–25 mph under the federal FMVSS 500 definition. Exact top speed depends on the specific model and configuration — check with us for the confirmed figure on any model you\'re considering.',
        ],
      },
    ],
  },
  {
    slug: 'golf-cart-insurance',
    title: 'Do You Need Insurance on a Golf Cart?',
    excerpt: 'When insurance is required, and when it\'s optional.',
    category: 'Buying Guide',
    sections: [
      {
        heading: 'Private property use',
        paragraphs: [
          'A standard golf cart used only on private property (a course, a community with its own rules) is typically not required to carry insurance, though many owners choose to anyway.',
        ],
      },
      {
        heading: 'Street-legal use',
        paragraphs: [
          'If you plan to drive a certified LSV on public roads, most states require registration and insurance, similar to a standard vehicle. Requirements vary by state — confirm with your local DMV and insurer before driving on public roads.',
        ],
      },
    ],
  },
  {
    slug: 'denago-golf-cart-recall-buyer-checks',
    title: 'Denago Golf Cart Recall: What Buyers Should Check',
    excerpt: 'What NHTSA recall campaign 26V-381 covers, and how to check a Denago cart before you buy.',
    category: 'Buying Guide',
    sections: [
      {
        heading: 'What the recall covers',
        paragraphs: [
          'NHTSA recall campaign 26V-381 covers certain Denago golf carts over a pedestrian warning sound issue, part of the federal low-speed-vehicle safety requirements under FMVSS 500. If you\'re buying a used Denago, this is worth checking before you hand over money.',
        ],
      },
      {
        heading: 'How to check before you buy',
        paragraphs: [
          'Look up the cart\'s VIN on NHTSA\'s recall database (nhtsa.gov/recalls), and ask the seller directly whether the recall repair has been completed. If you\'re buying new from an authorized dealer, ask them to confirm the unit has been inspected or updated under the campaign before delivery.',
          'We sell new golf carts from several brands, not just Denago — if recall history is a concern, contact us and we can walk through what we have in stock and its documentation.',
        ],
      },
    ],
    faq: [
      {
        q: 'What is NHTSA recall campaign 26V-381?',
        a: 'It\'s a federal recall campaign covering certain Denago golf carts for a pedestrian warning sound issue. Check nhtsa.gov/recalls with the cart\'s VIN for the current status.',
      },
      {
        q: 'Does a recall mean the cart is unsafe to drive?',
        a: 'A recall means the manufacturer and NHTSA have identified an issue to fix — it doesn\'t necessarily mean the cart is unsafe to use, but the repair should still be completed. Confirm the specific scope and remedy with Denago or an authorized dealer.',
      },
    ],
  },
  {
    slug: 'golf-cart-battery-chargers-36v-vs-48v',
    title: 'Golf Cart Battery Chargers: 36V vs. 48V Explained',
    excerpt: 'Why charger voltage has to match your battery bank, and what plug type to look for.',
    category: 'Batteries & Tech',
    sections: [
      {
        heading: 'Voltage has to match your battery bank',
        paragraphs: [
          'A charger is built for a specific voltage — 36V or 48V — matching your cart\'s battery pack. Using the wrong voltage charger can undercharge the pack or damage the batteries, so check your cart\'s voltage (it\'s usually on the battery compartment decal or owner\'s manual) before buying.',
          'Some chargers, like the Lester Summit Series II we carry, auto-range across 24V, 36V, and 48V packs, which removes the guesswork if you\'re not sure or if you service more than one cart.',
        ],
      },
      {
        heading: 'Plug type matters as much as voltage',
        paragraphs: [
          'Chargers also differ by connector — SB50 plug, Delta-Q style, or a round 3-pin plug are all common on different cart brands. Our current lineup covers a Lester Summit Series II (SB50, auto-ranging 36/48V), a VEVOR 48V 15A charger (Delta-Q style), an Allied Lithium 48V charger with a round 3-pin plug built for Club Car, and a Lester Summit 1050W on-board charger. Current listings run from about $149.99 to $656.99 depending on the model.',
        ],
      },
    ],
    faq: [
      {
        q: 'Can I use a 36V charger on a 48V golf cart?',
        a: 'No — the charger voltage needs to match your battery bank. Using a mismatched charger can undercharge the pack or cause damage over time. An auto-ranging charger like the Lester Summit Series II handles either voltage automatically.',
      },
      {
        q: 'How do I know what plug my cart uses?',
        a: 'Check the charging port on your current charger or the cart\'s manual — common types are SB50, Delta-Q style, and round 3-pin connectors. If you\'re not sure, contact us with your cart\'s brand and model and we can help confirm.',
      },
    ],
    ctaHref: '/parts-and-accessories/chargers/',
    ctaLabel: 'Shop Battery Chargers',
  },
  {
    slug: 'golf-cart-wheels-tires-buying-guide',
    title: 'Golf Cart Wheels & Tires Combo Buying Guide',
    excerpt: 'Turf, street, and all-terrain tires explained, and how wheel size affects ride height.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'Turf, street, or all-terrain?',
        paragraphs: [
          'Turf tires have a smooth, low-impact tread designed to protect golf course grass. Street tires are DOT-rated for paved paths and neighborhood roads. All-terrain tires use a deeper, more aggressive tread for dirt, gravel, or uneven ground. Our current combos cover all three: the RHOX Vegas 12" wheel with RXUT turf tire, the RHOX RX330 12" wheel with street tire, the Steeleng BULLDOG 10" low-profile DOT combo, and the Steeleng HD3 14" all-terrain combo — priced roughly $448.95 to $698.95.',
        ],
      },
      {
        heading: 'Bigger wheels mean more ground clearance',
        paragraphs: [
          'Moving from a 10" to a 12" or 14" wheel raises ride height and can improve ground clearance, but larger combos sometimes need a lift kit to clear the fenders without rubbing. Check the fender clearance on your specific cart model before ordering a larger combo, and see our lift kit guide if you\'re planning to go bigger.',
        ],
      },
    ],
    faq: [
      {
        q: 'Do I need a lift kit to fit bigger wheels?',
        a: 'Often, yes — a taller wheel/tire combo like the Steeleng HD3 14" set can rub against stock fenders without added lift. Smaller combos, like the 10" or 12" sets, are more likely to fit without any other changes, but check your model\'s fender clearance either way.',
      },
      {
        q: 'What\'s the difference between turf and street tires?',
        a: 'Turf tires use a smooth tread designed not to tear up grass on a golf course. Street tires are DOT-rated with a tread pattern built for paved surfaces. Pick based on where you\'ll actually be driving most.',
      },
    ],
    ctaHref: '/parts-and-accessories/wheels-tires/',
    ctaLabel: 'Shop Wheels & Tires',
  },
  {
    slug: 'golf-cart-lift-kit-buying-guide',
    title: 'Golf Cart Lift Kit Buying Guide: Club Car, E-Z-GO & Yamaha',
    excerpt: 'Lift kits are model-specific — here is what fits what, and why that matters.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'Lift kits are not universal',
        paragraphs: [
          'Unlike a battery or a light kit, a lift kit bolts into a specific suspension design and only fits the exact model it\'s built for. Our current lineup: a MadJax 6" King XD kit for Club Car Precedent/Onward/Tempo, a MadJax 6" Double A-Arm kit for E-Z-GO RXV (gas and electric), a MadJax 4" King XD kit for Yamaha Drive2, and a MadJax 5" King XD kit for E-Z-GO TXT (2014+). Confirm your exact model and year before ordering — these run roughly $592.95 to $755.95.',
        ],
      },
      {
        heading: 'Why height and what it changes',
        paragraphs: [
          'More lift height generally means room for larger wheels and tires and more ground clearance for rough terrain, but it also raises the center of gravity. If your community or golf course has rules about modified carts, check those before lifting a cart you\'ll use there.',
        ],
      },
    ],
    faq: [
      {
        q: 'Will a lift kit void my golf cart\'s warranty?',
        a: 'That depends on the manufacturer\'s own terms — some void drivetrain or suspension warranty coverage when aftermarket suspension parts are installed. Check with your cart\'s manufacturer or dealer before installing one if the warranty matters to you.',
      },
      {
        q: 'Can I pair a lift kit with bigger tires?',
        a: 'Yes — that\'s the most common reason to add one. See our wheels and tires guide for which combos pair well with added lift height.',
      },
    ],
    ctaHref: '/parts-and-accessories/lift-kits/',
    ctaLabel: 'Shop Lift Kits',
  },
  {
    slug: 'golf-cart-rear-seat-kits-guide',
    title: 'Rear Seat Kits: Turning a 2-Seat Cart Into a 4-Seater',
    excerpt: 'How a rear seat kit adds capacity to a 2-passenger cart, and why fitment is strict.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'How a rear seat kit works',
        paragraphs: [
          'A rear seat kit bolts onto the rear cargo bed of a 2-passenger cart, adding a bench for two more riders. We currently carry the MadJax Genesis 250 rear seat kit (buff cushion) built for Club Car Precedent, at $738.95, and the Steeleng NOMAD rear seat kit (factory white) built for E-Z-GO TXT, Medalist, and PDS models, at $368.95.',
        ],
      },
      {
        heading: 'Fitment is model-specific',
        paragraphs: [
          'Unlike a universal accessory, a rear seat kit is engineered for one specific cart body and bed shape — it won\'t bolt onto a different brand or model. Confirm your exact cart model before ordering, and contact us if you don\'t see your model listed.',
        ],
      },
    ],
    faq: [
      {
        q: 'Can I add a rear seat kit to any golf cart?',
        a: 'No — rear seat kits are built to bolt onto a specific model\'s cargo bed and frame. Check that your cart matches the listed fitment (for example, Club Car Precedent or E-Z-GO TXT) before ordering.',
      },
      {
        q: 'Does adding a rear seat kit change my cart\'s seating classification?',
        a: 'It increases physical seating capacity, but any street-legal or LSV classification depends on the manufacturer\'s own certification, not an aftermarket seat addition. Confirm with the manufacturer if that classification matters for your use.',
      },
    ],
    ctaHref: '/parts-and-accessories/seats/',
    ctaLabel: 'Shop Seats & Seat Kits',
  },
  {
    slug: 'golf-cart-seat-covers-guide',
    title: 'Golf Cart Seat Covers Guide: Blankets & Two-Tone Covers',
    excerpt: 'Dressing up or protecting the seats you already have, without replacing them.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'Protecting the seat you already have',
        paragraphs: [
          'If your cart already has a seat and you just want to protect or refresh it, a seat cover is the simpler option compared to a full rear seat kit. The Classic Accessories Fairway seat blanket ($34.38) drapes over an existing bench and fits across the brands we carry. The MadJax Riptide two-tone rear seat covers ($181.95) reupholster an existing rear seat with a fresh look, and are also listed as compatible across the brands we carry.',
        ],
      },
    ],
    faq: [
      {
        q: 'Will a universal seat cover fit my specific golf cart?',
        a: 'The seat blanket and two-tone covers we carry are listed as compatible across the brands we stock because they drape over or wrap an existing bench rather than bolting to a brand-specific frame. If you\'re unsure about your exact model, contact us to confirm.',
      },
      {
        q: 'What\'s the difference between a seat cover and a rear seat kit?',
        a: 'A seat cover protects or reupholsters a seat your cart already has. A rear seat kit adds an entirely new seat to a cart that doesn\'t have one yet — see our rear seat kit guide for that option.',
      },
    ],
    ctaHref: '/parts-and-accessories/seats/',
    ctaLabel: 'Shop Seats & Seat Covers',
  },
  {
    slug: 'golf-cart-enclosures-vs-covers',
    title: 'Golf Cart Enclosures vs. Storage Covers: Which Do You Need?',
    excerpt: 'A storage cover protects a parked cart; an enclosure lets you drive in cold or wet weather.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'Storage covers: protection while parked',
        paragraphs: [
          'A storage cover is meant for a cart that\'s parked, not moving — it keeps rain, dust, and sun off the body and seats. The RedHawk 6-passenger storage cover ($158.95, fits tops up to 119") is built for this and is listed as compatible across the brands we carry.',
        ],
      },
      {
        heading: 'Enclosures: driving in the weather',
        paragraphs: [
          'An enclosure is built to stay on while you drive, with clear vinyl or hard panels that zip or latch around the cart\'s frame. We carry the Classic Accessories Fairway Deluxe enclosure ($356.61, universal fit), the RedHawk Deluxe driveable enclosure for 88" tops ($318.95, universal fit), and the DoorWorks 4-passenger enclosure with hinged hard doors, built specifically for the E-Z-GO RXV ($1,268.95).',
        ],
      },
    ],
    faq: [
      {
        q: 'Can I drive with a storage cover on?',
        a: 'No — storage covers are designed for a parked cart and aren\'t built to stay on while driving. For driving in cold or wet weather, you need an enclosure, like the Classic Accessories Fairway Deluxe or a RedHawk driveable model.',
      },
      {
        q: 'Do enclosures fit any golf cart top size?',
        a: 'Not always — check the listed top size (for example, 88" or up to 119") against your cart\'s actual top dimensions, and note that some enclosures, like the DoorWorks hard-door model, are built for one specific model only.',
      },
    ],
    ctaHref: '/parts-and-accessories/covers-enclosures/',
    ctaLabel: 'Shop Covers & Enclosures',
  },
  {
    slug: 'golf-cart-windshields-guide',
    title: 'Golf Cart Windshields: Types, Fit & Installation',
    excerpt: 'Folding vs. fixed windshields, and why fitment is brand-specific.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'Folding windshields are the common choice',
        paragraphs: [
          'Most aftermarket golf cart windshields fold down when not needed and lock upright for use. We carry folding acrylic windshields for E-Z-GO TXT/Medalist (tinted, $148.95), Club Car Precedent/Onward/Tempo (1/4" impact-modified, $278.95), and Yamaha Drive/Drive2 (tinted acrylic, $128.95) — each built for that specific model\'s windshield frame mounts, so they\'re not interchangeable across brands.',
        ],
      },
      {
        heading: 'Don\'t forget mirrors',
        paragraphs: [
          'A windshield doesn\'t include mirrors. We carry a universal set of RedHawk side mirrors ($48.95 for both sides) that fits across the brands we stock, separate from the windshield itself.',
        ],
      },
    ],
    faq: [
      {
        q: 'Will a windshield for one brand fit a different brand\'s cart?',
        a: 'No — windshields mount to a specific frame\'s existing brackets, so a Club Car windshield won\'t fit an E-Z-GO or Yamaha cart. Match the windshield to your exact cart brand and model.',
      },
      {
        q: 'Are tinted windshields street-legal?',
        a: 'That depends on your state\'s windshield tint laws for low-speed vehicles, which we can\'t speak to for every jurisdiction. Check with your local DMV if you plan to drive a certified LSV on public roads.',
      },
    ],
    ctaHref: '/parts-and-accessories/windshields-mirrors/',
    ctaLabel: 'Shop Windshields & Mirrors',
  },
  {
    slug: 'golf-cart-heaters-guide',
    title: 'Golf Cart Heaters: Propane Options for Cold-Weather Rides',
    excerpt: 'How propane golf cart heaters work, and what to check before you buy one.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'Propane is the common fuel for cart heaters',
        paragraphs: [
          'Both heaters we currently carry run on propane rather than electricity: the Mr. Heater 4,000 BTU unit ($99.99, universal clip-on mount, about 5.5 hours of runtime per 1 lb cylinder) and the Coleman portable propane heater ($84.95, cup holder mount, piezo ignition). Both are listed as compatible across the brands we carry.',
        ],
      },
      {
        heading: 'If you need to cool down instead',
        paragraphs: [
          'For warm-weather comfort rather than heat, we also carry the RHOXAir 48V cabin cooling fan ($198.95), built for electric Club Car, E-Z-GO, and Yamaha carts specifically — it draws power from the cart\'s own 48V system rather than a separate fuel source.',
        ],
      },
    ],
    faq: [
      {
        q: 'Do you carry an electric golf cart heater?',
        a: 'Not currently — both heaters in our lineup run on propane. If you\'re specifically looking for an electric heater, contact us and we can let you know if that changes.',
      },
      {
        q: 'How long does a propane golf cart heater run on one cylinder?',
        a: 'The Mr. Heater 4,000 BTU unit is rated for roughly 5.5 hours per 1 lb propane cylinder. Runtime on other models can vary — check the specific unit\'s spec sheet.',
      },
    ],
    ctaHref: '/parts-and-accessories/comfort/',
    ctaLabel: 'Shop Heaters & Comfort',
  },
  {
    slug: 'best-led-light-kits-golf-carts',
    title: 'Best LED Light Kits for Golf Carts',
    excerpt: 'RGB bars, strip kits, and utility lighting — what each is actually built for.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'RGB lighting for looks, utility lighting for visibility',
        paragraphs: [
          'The RHOX 21.5" RGB LED light bar (120W, 7,800 lumens, $168.95) and the RHOX 20" RGB strip kit with Bluetooth controller ($115.95) are both color-changing accent lighting, controllable from a phone app in the strip kit\'s case. For actual visibility on dark trails or paths, the RHOX LED utility light bar and spotlight wiring kit with toggle switch ($58.95) is the more functional option. All three are listed as universal fit.',
        ],
      },
      {
        heading: 'Brand-specific kits exist too',
        paragraphs: [
          'If you drive a Yamaha Drive or G29, we also carry a Steeleng LED light kit built specifically for that model ($128.95), which integrates differently than the universal bar/strip options above.',
        ],
      },
    ],
    faq: [
      {
        q: 'Are RGB light kits street-legal?',
        a: 'Accent RGB lighting is typically for off-road or private-property use. If you plan to drive on public roads in a certified LSV, check your state\'s equipment rules — colored or flashing lights can run into restrictions that vary by state.',
      },
      {
        q: 'Do I need to splice into my cart\'s wiring to install one?',
        a: 'That depends on the kit — the utility wiring kit includes a toggle switch and wiring harness designed for a cleaner installation, while some bar/strip kits may need to tap into an existing power source. Check the specific product\'s installation notes, or contact us if you\'re not sure.',
      },
    ],
    ctaHref: '/parts-and-accessories/light-kits/',
    ctaLabel: 'Shop Light Kits',
  },
  {
    slug: 'golf-cart-bluetooth-speakers-audio-guide',
    title: 'Golf Cart Bluetooth Speakers & Audio Guide',
    excerpt: 'Portable speakers vs. mounted sound bars vs. a full overhead console system.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'From portable to fully installed',
        paragraphs: [
          'Our audio lineup spans a range of commitment levels: the BOSS 12" portable Bluetooth speaker ($78.95, universal) is the simplest, no-install option. The JBL 21" RallyBar Bluetooth sound bar ($714.95) and the ECOXGEAR 33" sound bar with RGB lighting ($528.95) mount to the cart and are both listed as universal fit. For a fully integrated system, the RedHawk overhead console with Bluetooth amp and speakers ($448) is built specifically for the Club Car Onward and isn\'t interchangeable with other models.',
        ],
      },
    ],
    faq: [
      {
        q: 'Do these speakers run off the cart\'s battery?',
        a: 'That varies by product — some are self-powered/rechargeable (like a portable Bluetooth speaker), while mounted systems like an overhead console amp typically wire into the cart\'s electrical system. Check the specific product\'s power specs before installing.',
      },
      {
        q: 'Will the overhead console fit a cart other than the Club Car Onward?',
        a: 'No — that specific console is built for the Club Car Onward\'s roof structure. For other brands or models, the portable speaker or universal sound bar options are the better fit.',
      },
    ],
    ctaHref: '/parts-and-accessories/interior-audio/',
    ctaLabel: 'Shop Audio & Interior',
  },
  {
    slug: 'best-accessories-for-icon-golf-carts',
    title: 'Best Accessories for Your ICON Golf Cart',
    excerpt: 'What fits an ICON cart from our current lineup, and what to check before ordering.',
    category: 'Fits Your Brand',
    sections: [
      {
        heading: 'Universal accessories that fit ICON carts',
        paragraphs: [
          'We don\'t carry ICON-specific body parts like lift kits or windshields yet, but a number of our accessories are listed as compatible across the brands we carry, ICON included: lithium battery packages, auto-ranging battery chargers, the Classic Accessories Fairway seat blanket and enclosure, RGB LED light bars and strip kits, propane heaters, RedHawk mirrors, and several Bluetooth speaker and sound bar options. Our full ICON-compatible lineup is filtered on one page — see the link below.',
          'Fit on a universal item still comes down to your cart\'s battery voltage, body dimensions, or mounting points — confirm the specifics for your exact ICON model before ordering, or contact us and we\'ll check.',
        ],
      },
    ],
    faq: [
      {
        q: 'Do you carry ICON-specific lift kits or windshields?',
        a: 'Not currently — those are model-specific parts, and we don\'t yet stock versions built for ICON\'s frame. Our universal accessories (batteries, chargers, lighting, audio, seat covers) do fit ICON carts.',
      },
      {
        q: 'How do I know if a universal accessory will fit my ICON cart?',
        a: 'Check the voltage (for batteries and chargers) and any listed dimensions against your specific ICON model. If you\'re unsure, contact us with your model and we can confirm before you order.',
      },
    ],
    ctaHref: '/parts-and-accessories/fits/icon/',
    ctaLabel: 'Shop Accessories That Fit ICON',
  },
  {
    slug: 'best-accessories-for-kandi-golf-carts',
    title: 'Best Accessories for Your Kandi Golf Cart',
    excerpt: 'What fits a Kandi cart from our current lineup, and what to check before ordering.',
    category: 'Fits Your Brand',
    sections: [
      {
        heading: 'Universal accessories that fit Kandi carts',
        paragraphs: [
          'Kandi is listed as a compatible brand on our universal accessories: lithium battery packages, auto-ranging battery chargers, the Classic Accessories Fairway seat blanket and enclosure, RGB LED lighting, propane heaters, universal mirrors, and our portable/mounted Bluetooth speaker options. We don\'t currently stock Kandi-specific lift kits, windshields, or rear seat kits, since those parts are built to one model\'s exact frame. Our full Kandi-compatible lineup is filtered on one page — see the link below.',
        ],
      },
    ],
    faq: [
      {
        q: 'Will a universal battery or charger work with my Kandi cart?',
        a: 'It should, provided the voltage matches your cart\'s battery bank — check that first. Our universal lithium battery and charger listings include Kandi in their compatible brands.',
      },
      {
        q: 'Do you stock Kandi-specific body parts like lift kits?',
        a: 'Not at this time. Lift kits, windshields, and rear seat kits in our current lineup are built for specific Club Car, E-Z-GO, and Yamaha models. Contact us if you\'re looking for something Kandi-specific and we can let you know if that changes.',
      },
    ],
    ctaHref: '/parts-and-accessories/fits/kandi/',
    ctaLabel: 'Shop Accessories That Fit Kandi',
  },
  {
    slug: 'best-accessories-for-bintelli-golf-carts',
    title: 'Best Accessories for Your Bintelli Golf Cart',
    excerpt: 'What fits a Bintelli cart from our current lineup, and what to check before ordering.',
    category: 'Fits Your Brand',
    sections: [
      {
        heading: 'Universal accessories that fit Bintelli carts',
        paragraphs: [
          'Bintelli is listed as a compatible brand on our universal accessories: lithium battery packages, auto-ranging battery chargers, the Classic Accessories Fairway seat blanket and enclosure, RGB LED lighting, propane heaters, universal mirrors, and Bluetooth speaker/sound bar options. We don\'t currently carry Bintelli-specific lift kits, windshields, or rear seat kits — those are built to one model\'s exact frame and we don\'t stock a Bintelli version yet. Our full Bintelli-compatible lineup is filtered on one page — see the link below.',
        ],
      },
    ],
    faq: [
      {
        q: 'Are your batteries and chargers safe to use on a Bintelli cart?',
        a: 'Our universal lithium battery and charger listings include Bintelli in their compatible brands, provided the voltage matches your cart\'s existing battery bank. Confirm your cart\'s voltage before ordering, or contact us.',
      },
      {
        q: 'Do you have Bintelli-specific lift kits or seat kits?',
        a: 'Not currently. Those parts are model-specific, and our current lift kit and rear seat kit lineup is built for Club Car, E-Z-GO, and Yamaha models. Contact us if you\'re looking for something Bintelli-specific.',
      },
    ],
    ctaHref: '/parts-and-accessories/fits/bintelli/',
    ctaLabel: 'Shop Accessories That Fit Bintelli',
  },
  {
    slug: 'how-to-winterize-a-golf-cart',
    title: 'How to Winterize Your Golf Cart',
    excerpt: 'The basics of storing a cart over winter, and which accessories help.',
    category: 'Maintenance',
    sections: [
      {
        heading: 'Before you put it away',
        paragraphs: [
          'A lead-acid battery pack needs a full charge before storage and periodic top-off charging through winter to avoid sulfation damage. A lithium (LiFePO4) pack is lower-maintenance but still benefits from a mid-range charge rather than sitting fully depleted. Check your specific battery type\'s manufacturer guidance for exact storage charge levels — we can\'t give a single number that applies to every pack.',
          'Keep tires inflated to their rated pressure, since sitting all winter on soft tires can cause flat-spotting. If the cart will sit outdoors or in an unheated space, a storage cover protects the body and seats from moisture and dust — see our enclosures and covers guide.',
        ],
      },
      {
        heading: 'A heater can extend your season instead',
        paragraphs: [
          'If you\'d rather keep driving through cold weather instead of storing the cart, a portable propane heater is a simpler option than skipping the season entirely — see our heater guide for what we carry.',
        ],
      },
    ],
    faq: [
      {
        q: 'Should I disconnect the battery for winter storage?',
        a: 'Manufacturer guidance varies by battery type and brand, so check your specific battery\'s documentation. In general, a lead-acid pack needs periodic charging through storage rather than being left to self-discharge completely.',
      },
      {
        q: 'Can I leave my golf cart outside all winter?',
        a: 'It depends on your climate and whether the cart has weather protection. A storage cover helps protect against rain, snow, and sun exposure if the cart has to sit outdoors — see our covers and enclosures guide.',
      },
    ],
    ctaHref: '/parts-and-accessories/covers-enclosures/',
    ctaLabel: 'Shop Covers & Enclosures',
  },
  {
    slug: 'golf-cart-maintenance-checklist',
    title: 'Golf Cart Maintenance Checklist: Tires, Battery & Lights',
    excerpt: 'A simple routine check covering the parts that wear out first.',
    category: 'Maintenance',
    sections: [
      {
        heading: 'What to check regularly',
        paragraphs: [
          'Tire pressure and tread wear are worth checking monthly, since underinflated tires wear unevenly and affect handling. Battery terminals on a lead-acid pack should be checked for corrosion and kept clean; a lithium pack is maintenance-free but still worth a visual check for any physical damage. Lights and any Bluetooth-connected accessories are easy to forget until they fail — a quick test before a ride beats finding out mid-trip.',
        ],
      },
      {
        heading: 'When it\'s time to replace something',
        paragraphs: [
          'Worn tires, a battery pack that no longer holds a useful charge, or light kits that have stopped working are all straightforward swaps rather than repairs. See our wheels and tires guide, battery guide, and LED light kit guide for what we currently carry.',
        ],
      },
    ],
    faq: [
      {
        q: 'How often should I check my golf cart\'s tire pressure?',
        a: 'Monthly is a reasonable baseline for most owners, though carts that sit for long stretches or see heavy use may need more frequent checks. Check your tire\'s sidewall for the rated pressure.',
      },
      {
        q: 'How do I know if my battery pack needs replacing?',
        a: 'A noticeable drop in range or runtime compared to when the pack was new is the usual sign, though the exact threshold depends on your battery type and age. If you\'re not sure, contact us with your cart\'s battery type and we can help you think through it.',
      },
    ],
    ctaHref: '/parts-and-accessories/',
    ctaLabel: 'Shop All Accessories',
  },
  {
    slug: 'lifted-vs-stock-golf-carts',
    title: 'Lifted vs. Stock Golf Carts: What Changes',
    excerpt: 'What a lift kit actually changes about how a cart rides and handles.',
    category: 'Parts & Accessories',
    sections: [
      {
        heading: 'Ground clearance and tire size go up',
        paragraphs: [
          'A lift kit raises the cart\'s frame or suspension, which creates room for larger wheels and tires and improves clearance over rough or uneven ground. See our lift kit guide for which models we carry and what fits which cart.',
        ],
      },
      {
        heading: 'Trade-offs to know about',
        paragraphs: [
          'A lifted cart sits with a higher center of gravity than stock, which is worth keeping in mind on side slopes or sharp turns. Some communities or golf courses also have rules about modified carts — check those before lifting a cart you\'ll use somewhere with its own regulations. A stock cart, by comparison, keeps the manufacturer\'s original ride height and handling characteristics.',
        ],
      },
    ],
    faq: [
      {
        q: 'Does a lift kit make a golf cart faster?',
        a: 'Not directly — a lift kit changes ride height and tire clearance, not the drivetrain or top speed. Larger tires from a lift-and-wheel combo can slightly change effective gearing, but that\'s a side effect, not the kit\'s purpose.',
      },
      {
        q: 'Is a lifted golf cart less stable?',
        a: 'A lifted cart has a higher center of gravity than stock, which can make it feel less stable on side slopes or in sharp turns. How much that matters depends on how and where you drive.',
      },
    ],
    ctaHref: '/parts-and-accessories/lift-kits/',
    ctaLabel: 'Shop Lift Kits',
  },
  {
    slug: 'golf-cart-accessories-gift-guide',
    title: 'Golf Cart Accessories Gift Guide',
    excerpt: 'A few accessory ideas across price points, for the golf cart owner in your life.',
    category: 'Buying Guide',
    sections: [
      {
        heading: 'Under $100',
        paragraphs: [
          'The Classic Accessories Fairway seat blanket ($34.38), the RedHawk mirror set ($48.95), the RHOX LED utility wiring kit ($58.95), and the BOSS portable Bluetooth speaker ($78.95) are all simple, universal-fit upgrades at a lower price point.',
        ],
      },
      {
        heading: 'A bigger upgrade',
        paragraphs: [
          'For something more substantial, a lithium battery package, a wheel and tire combo, or a full enclosure for cold-weather driving are all accessories most golf cart owners would appreciate but might not buy for themselves. Browse our full accessory catalog for current pricing and options across every category.',
        ],
      },
    ],
    faq: [
      {
        q: 'What\'s a good starter accessory for a golf cart owner?',
        a: 'A seat blanket, mirror set, or portable Bluetooth speaker are all low-cost, universal-fit options that work across most cart brands without needing to know exact model specs.',
      },
      {
        q: 'How do I know what fits their specific golf cart?',
        a: 'Universal items (batteries, chargers, lighting, seat blankets, most heaters) fit across the brands we carry. Model-specific items — lift kits, windshields, rear seat kits — need the cart\'s exact brand and model. If you\'re not sure, contact us with what you know and we can help.',
      },
    ],
    ctaHref: '/parts-and-accessories/',
    ctaLabel: 'Shop All Accessories',
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
