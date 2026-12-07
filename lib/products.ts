export type ProductBadge = 'Popular' | 'New' | 'Best Value' | 'Premium' | 'Sale' | null;

export interface ProductSpecs {
  drivetrain: 'Electric (Lithium)' | 'Gas (EFI)' | 'Accessory';
  passengers?: number;
  topSpeedMph?: number;
  rangeMiles?: string;
  batteryOrEngine: string;
  streetLegalLsv: boolean;
  weightLbs: number;
  dimensionsIn: string;
  warranty: string;
  brakes?: string;
  suspension?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandSlug: string;
  categorySlug: string;
  categoryName: string;
  subcategorySlug: string;
  subcategoryName: string;
  price: number;
  compareAtPrice?: number;
  badge: ProductBadge;
  shortDescription: string;
  description: string;
  image: string | null;
  illustrationType?: 'lithium-battery' | 'lift-wheel-kit' | 'enclosure-audio';
  sku: string;
  inStock: boolean;
  shippingClass: 'cart-standard' | 'cart-extended' | 'accessory-parcel' | 'accessory-ltl';
  highlights: string[];
  colors: string[];
  specs: ProductSpecs;
}

export interface Subcategory {
  slug: string;
  name: string;
  description: string;
}

export interface Category {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  subcategories: Subcategory[];
}

export interface BrandInfo {
  slug: string;
  name: string;
  logo: string;
  origin: string;
  specialty: string;
  description: string;
}

export const CATEGORIES: Category[] = [
  {
    slug: 'electric-golf-carts',
    name: 'Electric Golf Carts',
    shortName: 'Electric Carts',
    description:
      'Quiet, zero-emission lithium-ion electric golf carts built for neighborhoods, golf courses, and private communities.',
    subcategories: [
      {
        slug: '4-passenger-cruisers',
        name: '4-Passenger Cruisers',
        description: 'Balanced 2+2 and forward-facing electric neighborhood cruisers.',
      },
      {
        slug: '6-passenger-limo',
        name: '6-Passenger Limo',
        description: 'Extended-wheelbase family and resort electric shuttles.',
      },
      {
        slug: '2-passenger-course',
        name: '2-Passenger Course',
        description: 'Agile course-ready carts with integrated bag racks.',
      },
    ],
  },
  {
    slug: 'street-legal-lsv',
    name: 'Street-Legal LSVs',
    shortName: 'Street-Legal LSV',
    description:
      'FMVSS 500 compliant Low-Speed Vehicles with 17-digit VINs, DOT windshields, 3-point seatbelts, mirrors, and turn signals.',
    subcategories: [
      {
        slug: 'dot-4-seater',
        name: 'DOT 4-Seater',
        description: 'Compact street-legal 4-passenger neighborhood electric vehicles.',
      },
      {
        slug: 'dot-6-seater',
        name: 'DOT 6-Seater',
        description: 'Full-family 6-passenger street-legal cruisers with 25 mph capability.',
      },
    ],
  },
  {
    slug: 'lifted-off-road',
    name: 'Lifted & All-Terrain',
    shortName: 'Lifted & Trail',
    description:
      'Factory-lifted suspension golf carts with all-terrain tires, brush guards, and high-torque AC drivetrains.',
    subcategories: [
      {
        slug: 'lifted-4-seater',
        name: 'Lifted 4-Seater',
        description: 'High-clearance 4-passenger carts with 14" wheels and A-arm lift kits.',
      },
      {
        slug: 'lifted-6-seater',
        name: 'Lifted 6-Seater',
        description: 'Six-seat lifted cruisers ready for coastal gravel and estate trails.',
      },
    ],
  },
  {
    slug: 'gas-golf-carts',
    name: 'Gas Golf Carts',
    shortName: 'Gas Carts',
    description:
      'Fuel-injected EFI gas golf carts built for long range, zero charging downtime, and rugged everyday utility.',
    subcategories: [
      {
        slug: 'efi-2-passenger',
        name: 'EFI 2-Passenger',
        description: 'Ultra-quiet electronic fuel-injected course and ranch carts.',
      },
      {
        slug: 'efi-4-passenger',
        name: 'EFI 4-Passenger',
        description: 'Extended-range gas passenger carts for large properties.',
      },
    ],
  },
  {
    slug: 'parts-accessories',
    name: 'Parts & Accessories',
    shortName: 'Parts & Upgrades',
    description:
      'LiFePO4 lithium conversion kits, suspension lift packages, marine audio soundbars, and all-weather enclosures.',
    subcategories: [
      {
        slug: 'lithium-battery-kits',
        name: 'Lithium Battery Kits',
        description: 'Drop-in 48V and 51.2V LiFePO4 battery upgrades with smart BMS.',
      },
      {
        slug: 'wheels-lift-kits',
        name: 'Wheels & Lift Kits',
        description: 'Heavy-duty A-arm suspension lifts and 14" alloy tire packages.',
      },
      {
        slug: 'enclosures-audio',
        name: 'Enclosures & Audio',
        description: 'Weatherproof club enclosures and Bluetooth marine soundbars.',
      },
    ],
  },
];

export const BRANDS: BrandInfo[] = [
  {
    slug: 'icon-ev',
    name: 'ICON EV',
    logo: '/images/brands/icon-ev.svg',
    origin: 'Tampa, Florida',
    specialty: 'Lifted & Street-Legal Electric Carts',
    description:
      'Known for four-wheel disc brakes, 5kW AC motors, and factory-equipped street-legal lighting packages at competitive pricing.',
  },
  {
    slug: 'evolution',
    name: 'Evolution Electric Vehicles',
    logo: '/images/brands/evolution.svg',
    origin: 'Corona, California',
    specialty: 'Modern Forward-Facing Lithium Cruisers',
    description:
      'Features automotive-style touchscreens, maintenance-free lithium packs, and spacious 4- and 6-passenger forward-facing chassis.',
  },
  {
    slug: 'club-car',
    name: 'Club Car',
    logo: '/images/brands/club-car.svg',
    origin: 'Augusta, Georgia',
    specialty: 'Rust-Proof Aluminum Frame Cruisers',
    description:
      'Industry benchmark for aircraft-grade AlumiCore frames, refined suspension geometry, and high long-term resale value.',
  },
  {
    slug: 'ez-go',
    name: 'E-Z-GO',
    logo: '/images/brands/ez-go.svg',
    origin: 'Augusta, Georgia',
    specialty: 'ELiTE Samsung SDI Lithium LSVs',
    description:
      'Pioneered the four-forward-facing compact footprint with maintenance-free ELiTE lithium batteries and IntelliBrake safety.',
  },
  {
    slug: 'yamaha',
    name: 'Yamaha Golf-Car',
    logo: '/images/brands/yamaha.svg',
    origin: 'Newnan, Georgia',
    specialty: 'QuieTech EFI Gas & Independent Suspension',
    description:
      'Engineered with independent rear suspension and QuieTech electronic fuel injection running nearly as quietly as electric carts.',
  },
  {
    slug: 'porchlight-parts',
    name: 'Porchlight Upfit Supply',
    logo: '/images/brands/porchlight-parts.svg',
    origin: 'United States',
    specialty: 'Lithium Conversions, Lift Kits & Enclosures',
    description:
      'Curated upgrade kits tested for fitment on Club Car, E-Z-GO, Yamaha, ICON, and Evolution platforms.',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'plc-icon-i40l',
    slug: 'icon-i40l-lifted-4-passenger-lithium',
    name: 'ICON i40L Lifted 4-Passenger Lithium',
    brand: 'ICON EV',
    brandSlug: 'icon-ev',
    categorySlug: 'lifted-off-road',
    categoryName: 'Lifted & All-Terrain',
    subcategorySlug: 'lifted-4-seater',
    subcategoryName: 'Lifted 4-Seater',
    price: 9895,
    compareAtPrice: 10995,
    badge: 'Popular',
    shortDescription:
      'Factory-lifted 51V 105Ah lithium 4-seater with 4-wheel disc brakes, 14" all-terrain wheels, and street-legal lighting.',
    description:
      'Built for coastal lanes, gated neighborhoods, and uneven gravel drives, the ICON i40L pairs a 5kW Toyota-controller AC motor with a maintenance-free 51.2V 105Ah LiFePO4 battery pack. Comes standard with four-wheel hydraulic disc brakes, powder-coated brush guard, LED headlights and light bar, foldable rear flip seat, and onboard smart charger.',
    image: '/images/cart-icon-i40l.jpg',
    sku: 'PLC-ICN-I40L',
    inStock: true,
    shippingClass: 'cart-standard',
    highlights: [
      '51.2V 105Ah Eco Lithium battery with 40–50 mile real-world range',
      'Four-wheel hydraulic disc brakes with electromagnetic parking brake',
      'Factory 6-inch suspension lift with 14" matte black alloy wheels',
      'DOT-ready LED headlights, turn signals, horn, and side mirrors',
    ],
    colors: ['Matte Forest Pine', 'Graphite Metallic', 'Alpine White'],
    specs: {
      drivetrain: 'Electric (Lithium)',
      passengers: 4,
      topSpeedMph: 25,
      rangeMiles: '40–50 mi',
      batteryOrEngine: '51.2V 105Ah LiFePO4 + 5kW AC Motor',
      streetLegalLsv: true,
      weightLbs: 1065,
      dimensionsIn: '108" L × 53" W × 81" H',
      warranty: '3-Year Limited Vehicle / 5-Year Battery',
      brakes: '4-Wheel Hydraulic Disc',
      suspension: 'Independent MacPherson Strut + Rear Coil-Over',
    },
  },
  {
    id: 'plc-evolution-d5-maverick-6',
    slug: 'evolution-d5-ranger-6-passenger-lsv',
    name: 'Evolution D5 Ranger 6-Passenger LSV',
    brand: 'Evolution Electric Vehicles',
    brandSlug: 'evolution',
    categorySlug: 'street-legal-lsv',
    categoryName: 'Street-Legal LSVs',
    subcategorySlug: 'dot-6-seater',
    subcategoryName: 'DOT 6-Seater',
    price: 11495,
    badge: 'New',
    shortDescription:
      'Six forward-facing seats, 9" touchscreen with CarPlay/backup camera, 110Ah lithium pack, and 17-digit LSV VIN.',
    description:
      'Designed as a true family neighborhood shuttle, the Evolution D5 Ranger 6 seats six adults comfortably facing forward with automotive two-tone bolstered seating and three-point seatbelts. Features a 9-inch multi-functional touchscreen with backup camera, adjustable steering column, 6.3kW AC drivetrain, and a 48V 110Ah lithium battery.',
    image: '/images/cart-evolution-d5-6.jpg',
    sku: 'PLC-EVO-D5R6',
    inStock: true,
    shippingClass: 'cart-extended',
    highlights: [
      '17-digit federal LSV VIN with FMVSS 500 street-legal safety suite',
      '9" touchscreen display with backup camera and integrated soundbar',
      '48V 110Ah lithium battery delivering up to 45 miles per charge',
      'Rear lockable trunk storage plus fold-down tinted DOT windshield',
    ],
    colors: ['Pearl White', 'Coastal Slate', 'Obsidian Black'],
    specs: {
      drivetrain: 'Electric (Lithium)',
      passengers: 6,
      topSpeedMph: 25,
      rangeMiles: '38–45 mi',
      batteryOrEngine: '48V 110Ah Lithium + 6.3kW AC Motor',
      streetLegalLsv: true,
      weightLbs: 1290,
      dimensionsIn: '142" L × 55" W × 80" H',
      warranty: '2-Year Bumper-to-Bumper / 5-Year Lithium',
      brakes: '4-Wheel Hydraulic Disc (EM Brake)',
      suspension: 'Double Wishbone Independent Front',
    },
  },
  {
    id: 'plc-clubcar-onward-4p',
    slug: 'club-car-onward-4-passenger-hp-lithium',
    name: 'Club Car Onward 4-Passenger HP Lithium',
    brand: 'Club Car',
    brandSlug: 'club-car',
    categorySlug: 'electric-golf-carts',
    categoryName: 'Electric Golf Carts',
    subcategorySlug: '4-passenger-cruisers',
    subcategoryName: '4-Passenger Cruisers',
    price: 13250,
    badge: 'Premium',
    shortDescription:
      'Rust-proof aircraft-grade aluminum chassis, Club Car HP Li-Ion powertrain, and contoured espresso marine upholstery.',
    description:
      'The Club Car Onward 4-Passenger HP Lithium delivers whisper-quiet acceleration and unmatched corrosion resistance thanks to its signature AlumiCore frame. Equipped with premium espresso-stitched seating, programmable drive modes (Eco, Normal, Sport), bright LED headlights, and sleek alloy wheels for effortless neighborhood and club cruising.',
    image: '/images/cart-clubcar-onward.jpg',
    sku: 'PLC-CC-ONW4L',
    inStock: true,
    shippingClass: 'cart-standard',
    highlights: [
      'Rust-proof AlumiCore aircraft-grade aluminum frame',
      'Club Car High-Performance Lithium-Ion pack with 6-year warranty',
      'Three selectable drive modes tuned for hills or extended range',
      'Premium contoured seating with built-in rear grab bar & cupholders',
    ],
    colors: ['Champagne Metallic', 'Metallic Tuxedo Black', 'Glacier White'],
    specs: {
      drivetrain: 'Electric (Lithium)',
      passengers: 4,
      topSpeedMph: 19,
      rangeMiles: '35–42 mi',
      batteryOrEngine: '48V HP Lithium-Ion + 4.7kW AC Drive',
      streetLegalLsv: false,
      weightLbs: 910,
      dimensionsIn: '106" L × 47.2" W × 72" H',
      warranty: '3-Year Vehicle / 6-Year Lithium Battery',
      brakes: 'Self-Adjusting Rear Mechanical Drum',
      suspension: 'Independent A-Arm Front / Mono-Leaf Rear',
    },
  },
  {
    id: 'plc-ezgo-liberty-lsv',
    slug: 'ez-go-liberty-lsv-4-forward-facing',
    name: 'E-Z-GO Liberty LSV 4-Forward-Facing',
    brand: 'E-Z-GO',
    brandSlug: 'ez-go',
    categorySlug: 'street-legal-lsv',
    categoryName: 'Street-Legal LSVs',
    subcategorySlug: 'dot-4-seater',
    subcategoryName: 'DOT 4-Seater',
    price: 12890,
    badge: 'Best Value',
    shortDescription:
      'Compact 4-forward-facing street-legal LSV powered by maintenance-free ELiTE Samsung SDI lithium technology.',
    description:
      'The E-Z-GO Liberty solves the awkward rear-facing bench with four spacious forward-facing seats inside a tight garage-friendly wheelbase. Powered by E-Z-GO ELiTE lithium cells engineered with Samsung SDI, it features IntelliBrake automatic hill-hold, DOT safety glass, three-point belts, and full street-legal certification.',
    image: '/images/cart-ezgo-liberty-lsv.jpg',
    sku: 'PLC-EZG-LIBLSV',
    inStock: true,
    shippingClass: 'cart-standard',
    highlights: [
      'Four forward-facing seats in a compact 109" wheelbase',
      'Maintenance-free ELiTE Samsung SDI lithium battery (8-year warranty)',
      'IntelliBrake motor braking automatically engages when parked',
      'Complete DOT LSV equipment: VIN, 3-point belts, mirrors, wiper, horn',
    ],
    colors: ['Midnight Navy', 'Patriot Blue', 'Slate Gray'],
    specs: {
      drivetrain: 'Electric (Lithium)',
      passengers: 4,
      topSpeedMph: 25,
      rangeMiles: '35–45 mi',
      batteryOrEngine: '56.7V ELiTE Samsung SDI Lithium',
      streetLegalLsv: true,
      weightLbs: 945,
      dimensionsIn: '109" L × 48.5" W × 73" H',
      warranty: '2-Year Vehicle / 8-Year Battery',
      brakes: '4-Wheel Hydraulic Disc + IntelliBrake',
      suspension: 'Independent Front Coil-Over',
    },
  },
  {
    id: 'plc-yamaha-drive2-quietech',
    slug: 'yamaha-drive2-quietech-efi-2-passenger',
    name: 'Yamaha Drive2 QuieTech EFI 2-Passenger',
    brand: 'Yamaha Golf-Car',
    brandSlug: 'yamaha',
    categorySlug: 'gas-golf-carts',
    categoryName: 'Gas Golf Carts',
    subcategorySlug: 'efi-2-passenger',
    subcategoryName: 'EFI 2-Passenger',
    price: 8495,
    badge: null,
    shortDescription:
      'Ultra-quiet 60.5 dB electronic fuel-injected gas golf cart with independent rear suspension and 45 mpg efficiency.',
    description:
      'For golfers, acreage owners, and drivers who want instant refueling without range limits, the Yamaha Drive2 QuieTech EFI runs at a hushed 60.5 decibels while delivering up to 250+ miles per tank. Features Yamaha’s exclusive Independent Rear Suspension (IRS), automotive-style dash with dual USB ports, and plush sculpted bucket seating.',
    image: '/images/cart-yamaha-drive2-gas.jpg',
    sku: 'PLC-YAM-D2Q2',
    inStock: true,
    shippingClass: 'cart-standard',
    highlights: [
      '357cc Yamaha QuieTech EFI engine operating at just 60.5 dB',
      '250+ mile fuel range on a single 5.8-gallon tank',
      'True Independent Rear Suspension for plush ride quality',
      'Integrated rear golf bag sweater basket and dual USB dash ports',
    ],
    colors: ['Graphite Metallic', 'Moonstone Silver', 'Glacier White'],
    specs: {
      drivetrain: 'Gas (EFI)',
      passengers: 2,
      topSpeedMph: 19,
      rangeMiles: '250+ mi / tank',
      batteryOrEngine: '357cc Yamaha QuieTech EFI 4-Stroke',
      streetLegalLsv: false,
      weightLbs: 745,
      dimensionsIn: '93.6" L × 47.3" W × 70.2" H',
      warranty: '4-Year Limited Factory Warranty',
      brakes: 'Self-Adjusting Rear Mechanical Drum',
      suspension: 'Independent Rear Suspension (IRS)',
    },
  },
  {
    id: 'plc-icon-i60l-lifted',
    slug: 'icon-i60l-lifted-6-passenger-trail',
    name: 'ICON i60L Lifted 6-Passenger Trail Edition',
    brand: 'ICON EV',
    brandSlug: 'icon-ev',
    categorySlug: 'lifted-off-road',
    categoryName: 'Lifted & All-Terrain',
    subcategorySlug: 'lifted-6-seater',
    subcategoryName: 'Lifted 6-Seater',
    price: 11295,
    compareAtPrice: 12195,
    badge: 'Sale',
    shortDescription:
      'Six-passenger lifted lithium cruiser with upgraded 105Ah pack, rear flip cargo deck, and 4-wheel disc brakes.',
    description:
      'Built to haul the whole crew plus beach chairs or coolers, the ICON i60L combines an extended six-seat chassis with a factory 6-inch lift, aggressive 23" all-terrain tires, and a high-torque 5kW AC motor. The rear bench flips flat into a textured utility deck in seconds.',
    image: '/images/cart-icon-i60l-6p.jpg',
    sku: 'PLC-ICN-I60L',
    inStock: true,
    shippingClass: 'cart-extended',
    highlights: [
      'Six-adult capacity with folding rear cargo flat-bed seat',
      '51.2V 105Ah lithium pack with high-output 450A controller',
      'Standard 4-wheel disc brakes and heavy-duty front brush guard',
      'Extended color-matched canopy covering all three seating rows',
    ],
    colors: ['Matte Forest Pine', 'Sandstone Tan', 'Jet Black'],
    specs: {
      drivetrain: 'Electric (Lithium)',
      passengers: 6,
      topSpeedMph: 25,
      rangeMiles: '35–45 mi',
      batteryOrEngine: '51.2V 105Ah LiFePO4 + 5kW AC Motor',
      streetLegalLsv: true,
      weightLbs: 1245,
      dimensionsIn: '138" L × 53" W × 81" H',
      warranty: '3-Year Limited Vehicle / 5-Year Battery',
      brakes: '4-Wheel Hydraulic Disc',
      suspension: '6" Lifted A-Arm Front / Heavy-Duty Rear Coil',
    },
  },
  {
    id: 'plc-evolution-classic4',
    slug: 'evolution-classic-4-plus-lithium',
    name: 'Evolution Classic 4 Plus Lithium',
    brand: 'Evolution Electric Vehicles',
    brandSlug: 'evolution',
    categorySlug: 'electric-golf-carts',
    categoryName: 'Electric Golf Carts',
    subcategorySlug: '4-passenger-cruisers',
    subcategoryName: '4-Passenger Cruisers',
    price: 8995,
    compareAtPrice: 9695,
    badge: 'Best Value',
    shortDescription:
      'Sleek 4-passenger neighborhood lithium cruiser with 9" multimedia display, tinted folding windshield, and diamond-stitched cabin.',
    description:
      'The Evolution Classic 4 Plus pairs everyday neighborhood agility with automotive-inspired interior refinement. Powered by a maintenance-free 48V 110Ah lithium battery and 4kW AC motor, it features diamond-stitched marine vinyl seats, a 9-inch touchscreen display with backup camera, tinted fold-down windshield, and bright LED road lighting.',
    image: '/images/cart-evolution-classic4.jpg',
    sku: 'PLC-EVO-CL4P',
    inStock: true,
    shippingClass: 'cart-standard',
    highlights: [
      '48V 110Ah lithium battery delivering 38–45 miles on a single charge',
      '9" touchscreen multimedia console with integrated backup camera',
      'Diamond-stitched marine vinyl upholstery & brushed 12" alloy wheels',
      'Foldable rear passenger bench converting quickly into a cargo deck',
    ],
    colors: ['Pearl White', 'Champagne Gold', 'Obsidian Black'],
    specs: {
      drivetrain: 'Electric (Lithium)',
      passengers: 4,
      topSpeedMph: 25,
      rangeMiles: '38–45 mi',
      batteryOrEngine: '48V 110Ah Lithium + 4kW AC Drive',
      streetLegalLsv: true,
      weightLbs: 980,
      dimensionsIn: '112" L × 50" W × 76" H',
      warranty: '2-Year Limited Vehicle / 5-Year Lithium',
      brakes: 'Electromagnetic + Rear Hydraulic Disc',
      suspension: 'Double Wishbone Independent Front',
    },
  },
  {
    id: 'plc-yamaha-concierge4',
    slug: 'yamaha-drive2-concierge-4-efi-gas',
    name: 'Yamaha Drive2 Concierge 4 EFI Gas',
    brand: 'Yamaha Golf-Car',
    brandSlug: 'yamaha',
    categorySlug: 'gas-golf-carts',
    categoryName: 'Gas Golf Carts',
    subcategorySlug: 'efi-4-passenger',
    subcategoryName: 'EFI 4-Passenger',
    price: 9650,
    badge: 'New',
    shortDescription:
      'Four forward-facing EFI gas shuttle powered by Yamaha QuieTech 357cc fuel injection with 240+ mile range and independent suspension.',
    description:
      'Built for large estates, resorts, and neighborhoods where four forward-facing seats and zero charging downtime matter most, the Yamaha Drive2 Concierge 4 runs Yamaha’s whisper-quiet 357cc QuieTech EFI gas engine paired with independent rear suspension, automotive-grade espresso seating, and an extended four-passenger sun top.',
    image: '/images/cart-yamaha-concierge4.jpg',
    sku: 'PLC-YAM-C4EFI',
    inStock: true,
    shippingClass: 'cart-extended',
    highlights: [
      'Four forward-facing contoured seats under a full extended canopy',
      'Ultra-quiet 357cc QuieTech EFI gas engine with 240+ mile tank range',
      'Independent Rear Suspension (IRS) for smooth estate & pavement handling',
      'Dual USB dash power ports, LED headlights & heavy-duty bumper trim',
    ],
    colors: ['Champagne Metallic', 'Graphite Metallic', 'Glacier White'],
    specs: {
      drivetrain: 'Gas (EFI)',
      passengers: 4,
      topSpeedMph: 19,
      rangeMiles: '240+ mi / tank',
      batteryOrEngine: '357cc Yamaha QuieTech EFI 4-Stroke',
      streetLegalLsv: false,
      weightLbs: 965,
      dimensionsIn: '124" L × 47.3" W × 71" H',
      warranty: '4-Year Limited Factory Warranty',
      brakes: 'Self-Adjusting Mechanical Drum',
      suspension: 'Independent Rear Suspension (IRS)',
    },
  },
  {
    id: 'plc-acc-lithium-105',
    slug: '48v-105ah-lifepo4-lithium-conversion-kit',
    name: '48V 105Ah LiFePO4 Lithium Conversion Kit',
    brand: 'Porchlight Upfit Supply',
    brandSlug: 'porchlight-parts',
    categorySlug: 'parts-accessories',
    categoryName: 'Parts & Accessories',
    subcategorySlug: 'lithium-battery-kits',
    subcategoryName: 'Lithium Battery Kits',
    price: 1895,
    badge: 'Best Value',
    shortDescription:
      'Drop-in single-pack lithium upgrade cutting 280+ lbs of lead-acid weight, complete with 15A charger and Bluetooth BMS.',
    description:
      'Replace six heavy lead-acid batteries with a single steel-cased 51.2V 105Ah Grade-A LiFePO4 pack. Engineered for Club Car, E-Z-GO, and Yamaha 48V carts, this complete kit includes the battery, 15A waterproof smart charger, state-of-charge dash meter, hold-down bracketry, and 48V-to-12V voltage reducer.',
    image: null,
    illustrationType: 'lithium-battery',
    sku: 'PLC-ACC-LFP105',
    inStock: true,
    shippingClass: 'accessory-ltl',
    highlights: [
      '3,500+ deep cycles with integrated 200A Smart BMS & Bluetooth app',
      'Sheds 280+ lbs compared to standard 6x8V flooded lead-acid packs',
      'Includes 15A waterproof onboard charger & digital dash SOC gauge',
      'Zero watering, zero terminal corrosion, 3–4 hour full recharge',
    ],
    colors: ['Powder-Coated Charcoal Steel'],
    specs: {
      drivetrain: 'Accessory',
      batteryOrEngine: '51.2V 105Ah (5.37 kWh) LiFePO4',
      streetLegalLsv: false,
      weightLbs: 98,
      dimensionsIn: '18.1" L × 13.2" W × 9.7" H',
      warranty: '5-Year Replacement Warranty',
    },
  },
  {
    id: 'plc-acc-lift-wheel',
    slug: '6-inch-double-a-arm-lift-14-wheel-bundle',
    name: '6" Double A-Arm Lift & 14" All-Terrain Wheel Kit',
    brand: 'Porchlight Upfit Supply',
    brandSlug: 'porchlight-parts',
    categorySlug: 'parts-accessories',
    categoryName: 'Parts & Accessories',
    subcategorySlug: 'wheels-lift-kits',
    subcategoryName: 'Wheels & Lift Kits',
    price: 1145,
    badge: null,
    shortDescription:
      'Bolt-on 6" heavy-duty double A-arm suspension lift paired with four mounted 14" matte black wheels & 23" DOT tires.',
    description:
      'Transform ride clearance and stance without cutting or welding. This matched package includes a powder-coated steel double A-arm front suspension lift kit with adjustable camber/toe, heavy-duty rear leaf risers, and four pre-mounted 14×7 matte black aluminum wheels wrapped in 23×10-14 DOT-approved all-terrain tires.',
    image: null,
    illustrationType: 'lift-wheel-kit',
    sku: 'PLC-ACC-LFT14',
    inStock: true,
    shippingClass: 'accessory-ltl',
    highlights: [
      'True bolt-on installation for Club Car Precedent/Onward, E-Z-GO RXV/TXT, or Yamaha Drive2',
      'Pre-mounted & balanced 23" DOT street/trail all-terrain tires',
      'Includes chrome/black lug nuts and matching center caps',
      'Greaseable urethane bushings for quiet long-term articulation',
    ],
    colors: ['Matte Black Alloy', 'Machined Gunmetal'],
    specs: {
      drivetrain: 'Accessory',
      batteryOrEngine: 'Universal Fitment (Specify Cart Model at Checkout)',
      streetLegalLsv: true,
      weightLbs: 118,
      dimensionsIn: 'Ships in 2 Reinforced Freight Cartons',
      warranty: '2-Year Structural Warranty',
    },
  },
  {
    id: 'plc-acc-enclosure-audio',
    slug: 'all-weather-enclosure-marine-soundbar-bundle',
    name: 'All-Weather 4-Passenger Enclosure & Bluetooth Soundbar',
    brand: 'Porchlight Upfit Supply',
    brandSlug: 'porchlight-parts',
    categorySlug: 'parts-accessories',
    categoryName: 'Parts & Accessories',
    subcategorySlug: 'enclosures-audio',
    subcategoryName: 'Enclosures & Audio',
    price: 540,
    badge: 'Popular',
    shortDescription:
      'Marine-grade 300D waterproof track enclosure paired with an IP66 28-inch 500W Bluetooth golf cart soundbar.',
    description:
      'Extend your riding season through brisk mornings and coastal showers while upgrading your cabin sound. Pairs a UV-stabilized, clear-window zippered 4-passenger enclosure (80" extended top fitment) with a 28-inch 8-speaker IP66 marine Bluetooth soundbar and universal roof-rail mounting clamps.',
    image: null,
    illustrationType: 'enclosure-audio',
    sku: 'PLC-ACC-ENCSB',
    inStock: true,
    shippingClass: 'accessory-parcel',
    highlights: [
      'Heavy-duty 300D marine canvas with roll-up zippered doors',
      'IP66 waterproof 28" Bluetooth 5.0 soundbar with 500W peak output',
      'Includes 12V wiring harness and vibration-damped mount brackets',
      'Fits standard 80" extended 4-passenger tops',
    ],
    colors: ['Charcoal Slate', 'Warm Khaki'],
    specs: {
      drivetrain: 'Accessory',
      batteryOrEngine: '12V DC Harness Included',
      streetLegalLsv: false,
      weightLbs: 34,
      dimensionsIn: '32" L × 12" W × 11" H (Boxed)',
      warranty: '2-Year Limited Warranty',
    },
  },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return PRODUCTS.filter((p) => p.categorySlug === categorySlug);
}

export function getProductsByBrand(brandSlug: string): Product[] {
  return PRODUCTS.filter((p) => p.brandSlug === brandSlug);
}

/**
 * Builds a ~150-char meta description from real product facts already shown
 * on the page (shortDescription + specs) — never fabricated, just padded
 * toward the SEO target band instead of stopping wherever shortDescription ends.
 */
export function buildMetaDescription(product: Product): string {
  const base = product.shortDescription.trim();
  if (base.length >= 140) return base.length > 160 ? `${base.slice(0, 157)}...` : base;

  const facts: string[] = [];
  if (product.specs.passengers) facts.push(`${product.specs.passengers}-passenger`);
  if (product.specs.topSpeedMph) facts.push(`${product.specs.topSpeedMph} mph`);
  if (product.specs.rangeMiles) facts.push(`${product.specs.rangeMiles} range`);
  facts.push(`from $${product.price.toLocaleString('en-US')}`);

  let result = base;
  for (const fact of facts) {
    const candidate = `${result} ${fact}.`.replace(/\.\.$/, '.');
    if (candidate.length > 160) break;
    result = candidate;
    if (result.length >= 140) break;
  }
  return result;
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return PRODUCTS;
  return PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q) ||
      p.subcategoryName.toLowerCase().includes(q) ||
      p.shortDescription.toLowerCase().includes(q) ||
      p.specs.batteryOrEngine.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q)
  );
}
