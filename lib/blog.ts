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
}

function priceRangeLine(): string {
  const prices = getAllProducts()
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
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
