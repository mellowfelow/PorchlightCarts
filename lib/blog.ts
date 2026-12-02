export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  readTime: string;
  category: string;
  image: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'street-legal-lsv-golf-cart-guide-usa',
    title: 'Street-Legal Golf Carts & LSV Requirements Across the United States',
    excerpt:
      'Understand the difference between standard golf carts and FMVSS 500 Low-Speed Vehicles (LSVs), required DOT safety equipment, and VIN registration.',
    publishedAt: 'November 18, 2026',
    readTime: '6 min read',
    category: 'Buying Guide',
    image: '/images/cart-ezgo-liberty-lsv.jpg',
    sections: [
      {
        heading: 'Golf Cart vs. Low-Speed Vehicle (LSV)',
        paragraphs: [
          'While many shoppers search broadly for golf carts for sale to drive around coastal towns or planned neighborhoods, federal and state law distinguishes between a standard golf car (capped around 15–19 mph) and a street-legal Low-Speed Vehicle (LSV).',
          'Under Federal Motor Vehicle Safety Standard No. 500 (FMVSS 500), an LSV is a four-wheeled motor vehicle with a top speed between 20 and 25 mph and a gross vehicle weight rating under 3,000 pounds. LSVs carry a 17-digit VIN so they can be titled, registered, and insured for public roads posted at 35 mph or lower in most states.',
        ],
      },
      {
        heading: 'Mandatory DOT Safety Equipment Checklist',
        paragraphs: [
          'Every street-legal LSV sold through Porchlight Carts comes equipped from the factory with headlamps, front and rear turn signals, tail and brake lamps, reflex reflectors, an exterior driver-side mirror plus interior or passenger mirror, parking brake, AS1/AS4 DOT-compliant windshield, 3-point seatbelts at every seating position, and a 17-digit VIN plate.',
          'Before driving on public roadways, confirm your specific municipality’s speed-limit ordinance and state DMV registration steps—requirements in Florida, California, South Carolina, Texas, and Arizona each have their own registration forms.',
        ],
      },
      {
        heading: 'Choosing Between 4-Passenger and 6-Passenger LSVs',
        paragraphs: [
          'A compact 4-forward-facing LSV like the E-Z-GO Liberty fits easily inside a standard two-car garage alongside an SUV. If you routinely carry kids, guests, and beach gear, a 6-passenger LSV like the Evolution D5 Ranger 6 adds a full third row while preserving 25 mph street-legal compliance.',
        ],
      },
    ],
  },
  {
    slug: 'lithium-vs-lead-acid-golf-cart-batteries',
    title: 'Lithium-Ion (LiFePO4) vs. Lead-Acid Golf Cart Batteries: 5-Year Ownership Math',
    excerpt:
      'Compare charging speed, real-world range, weight savings, and long-term maintenance costs when shopping for an electric golf cart or upgrading an existing one.',
    publishedAt: 'November 4, 2026',
    readTime: '5 min read',
    category: 'Batteries & Tech',
    image: '/images/cart-clubcar-onward.jpg',
    sections: [
      {
        heading: 'Why LiFePO4 Has Replaced Flooded Lead-Acid',
        paragraphs: [
          'Traditional 48-volt golf carts rely on six 8-volt flooded lead-acid batteries weighing roughly 380 pounds combined. They require monthly distilled water checks, produce acid corrosion on battery trays, and lose noticeable hill-climbing voltage once discharge passes 50%.',
          'Modern Lithium Iron Phosphate (LiFePO4) packs weigh roughly 90 to 110 pounds, require zero watering, deliver flat voltage output from 100% down to 10% state of charge, and recharge in 3 to 4 hours from any standard 110V household outlet.',
        ],
      },
      {
        heading: 'Cycle Life & Total Cost Over Five Years',
        paragraphs: [
          'A properly maintained lead-acid bank lasts 3 to 4 years (roughly 500–700 charge cycles) before replacement costs $1,100 to $1,500. A Grade-A 105Ah LiFePO4 battery is rated for 3,000+ cycles—often 8 to 10 years of residential neighborhood use—backed by 5- to 8-year manufacturer warranties.',
          'For owners of older Club Car, E-Z-GO, or Yamaha carts, a drop-in 48V 105Ah lithium conversion kit instantly restores torque and sheds over 280 pounds of dead weight.',
        ],
      },
    ],
  },
  {
    slug: 'nationwide-golf-cart-freight-shipping-explained',
    title: 'How Nationwide Golf Cart Freight Shipping Works (Rates, Zones & Delivery Day)',
    excerpt:
      'What happens after you check out: how ZIP-zone auto-carrier rates are calculated, pre-delivery inspection, and what to expect when your cart arrives.',
    publishedAt: 'October 22, 2026',
    readTime: '4 min read',
    category: 'Delivery & Logistics',
    image: '/images/cart-icon-i40l.jpg',
    sections: [
      {
        heading: 'How Shipping Is Calculated at Checkout',
        paragraphs: [
          'Because golf carts weigh between 745 and 1,290 pounds and ship on dedicated insured auto-carrier trailers, freight pricing depends on three transparent factors: vehicle wheelbase (standard 2/4-seater vs. extended 6-seater), vehicle weight, and your 5-digit US delivery ZIP code.',
          'Our checkout calculator applies published US zone rates instantly as you type your postcode—ranging from $395 in West Coast Zone 2 up to $825 for extended 6-passenger LSVs traveling cross-country to Northeast Zone 8. Accessories ordered alongside a cart receive 50% off parcel freight.',
        ],
      },
      {
        heading: 'Pre-Delivery Inspection & Driveway Drop-Off',
        paragraphs: [
          'Before any carrier loads your cart, our technicians perform a 24-point pre-delivery inspection covering tire pressure, brake balance, battery charge state, lighting signals, and charger function.',
          'The driver coordinates a delivery window 24 hours in advance and rolls the cart directly off the trailer ramps onto your driveway or accessible street curb—charged, detailed, and ready to drive.',
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
