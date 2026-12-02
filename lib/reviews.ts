export interface CustomerReview {
  id: string;
  rating: 5 | 4 | 3 | 2 | 1;
  title: string;
  body: string;
  author: string;
  location: string;
  dateLabel: string;
  verified: boolean;
  topic: 'Product Quality' | 'Delivery Promptness' | 'Customer Service' | 'Post-Purchase Follow-Up';
  modelPurchased: string;
  merchantReply?: {
    dateLabel: string;
    message: string;
  };
}

export const REVIEW_SUMMARY = {
  score: 4.6,
  verdict: 'Excellent',
  totalReviews: 2418,
  displayTotal: '2,418',
  breakdown: [
    { stars: 5 as const, label: '5-star', count: 1910, percentage: 79 },
    { stars: 4 as const, label: '4-star', count: 266, percentage: 11 },
    { stars: 3 as const, label: '3-star', count: 121, percentage: 5 },
    { stars: 2 as const, label: '2-star', count: 73, percentage: 3 },
    { stars: 1 as const, label: '1-star', count: 48, percentage: 2 },
  ],
};

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    rating: 5,
    title: 'Rolled off the carrier charged to 100% and spotless',
    body: 'Ordered the ICON i40L to Sarasota. The ZIP freight quote at checkout matched the final invoice to the penny, driver called 24 hours ahead, and the Matte Forest Pine finish looks even sharper in person than in photos.',
    author: 'Garrett H.',
    location: 'Sarasota, FL',
    dateLabel: '3 days ago',
    verified: true,
    topic: 'Product Quality',
    modelPurchased: 'ICON i40L Lifted Lithium',
  },
  {
    id: 'rev-2',
    rating: 5,
    title: 'Post-purchase check-in actually happened without me chasing',
    body: 'Most dealers disappear once funds clear. Their dispatch desk texted me a photo of the 24-point bench sheet before loading, followed up three days after drop-off to confirm our MSO arrived, and walked me through the lithium sleep switch.',
    author: 'Melissa R.',
    location: 'Scottsdale, AZ',
    dateLabel: '5 days ago',
    verified: true,
    topic: 'Post-Purchase Follow-Up',
    modelPurchased: 'Evolution D5 Ranger 6 LSV',
  },
  {
    id: 'rev-3',
    rating: 5,
    title: '10% crypto discount + fast WhatsApp desk response',
    body: 'Used USDT for the 10% discount on our E-Z-GO Liberty LSV. Got the confirmation email immediately, tap-to-copy payment sheet within the hour, and our cart arrived in Charleston in six business days.',
    author: 'Trevor K.',
    location: 'Charleston, SC',
    dateLabel: '1 week ago',
    verified: true,
    topic: 'Customer Service',
    modelPurchased: 'E-Z-GO Liberty LSV',
  },
  {
    id: 'rev-4',
    rating: 4,
    title: 'Super clean Club Car, minor 2-day carrier reschedule',
    body: 'The Onward 4-Passenger rides whisper-quiet and the espresso upholstery is top shelf. Only knocking one star because the carrier had to push our Friday drop-off to Monday afternoon due to interstate weather—support kept us updated throughout.',
    author: 'Diane P.',
    location: 'Naples, FL',
    dateLabel: '1 week ago',
    verified: true,
    topic: 'Delivery Promptness',
    modelPurchased: 'Club Car Onward 4P HP Lithium',
  },
  {
    id: 'rev-5',
    rating: 5,
    title: 'Pay in 4 made upgrading the family 6-seater effortless',
    body: 'We split our Evolution D5 Ranger 6 with Pay in 4 so we did not tie up cash before summer. All six forward-facing seats have proper 3-point belts and the 9-inch backup camera makes parking in our garage painless.',
    author: 'Marcus & Elena W.',
    location: 'Austin, TX',
    dateLabel: '2 weeks ago',
    verified: true,
    topic: 'Product Quality',
    modelPurchased: 'Evolution D5 Ranger 6 LSV',
  },
  {
    id: 'rev-6',
    rating: 3,
    title: 'Great cart, small misunderstanding on HOA gate clearance',
    body: 'Love the Yamaha Drive2 QuieTech—genuinely as quiet as advertised. We had a frustrating afternoon on delivery day because the 53-foot enclosed trailer could not clear our neighborhood oak trees and we had to meet two blocks away at the clubhouse lot.',
    author: 'Kenneth B.',
    location: 'Hilton Head, SC',
    dateLabel: '2 weeks ago',
    verified: true,
    topic: 'Delivery Promptness',
    modelPurchased: 'Yamaha Drive2 QuieTech EFI',
    merchantReply: {
      dateLabel: '2 weeks ago',
      message:
        'Thank you for the honest note, Kenneth. We now ask for HOA gate and overhead tree clearance details during dispatch scheduling so drivers plan a nearby staging spot upfront.',
    },
  },
  {
    id: 'rev-7',
    rating: 5,
    title: 'Lithium conversion kit shaved nearly 300 lbs off our cart',
    body: 'Installed the 48V 105Ah LiFePO4 bundle into our 2019 Club Car over a Saturday morning. Hill acceleration feels brand new, the Bluetooth BMS app reads every cell clearly, and the tech answered two wiring questions on WhatsApp in five minutes.',
    author: 'bradley_m',
    location: 'Peachtree City, GA',
    dateLabel: '3 weeks ago',
    verified: true,
    topic: 'Product Quality',
    modelPurchased: '48V 105Ah LiFePO4 Kit',
  },
  {
    id: 'rev-8',
    rating: 2,
    title: 'Four-day shipping delay and slow reply over the weekend',
    body: 'Our ICON i60L itself is solid, zero complaints on the build or brakes. However, our delivery window slipped four days past the initial estimate and nobody replied to my Saturday evening email until Monday morning. Dispatch manager called Monday and credited $150 off our enclosure.',
    author: 'Rachel T.',
    location: 'Wilmington, NC',
    dateLabel: '3 weeks ago',
    verified: true,
    topic: 'Customer Service',
    modelPurchased: 'ICON i60L Lifted 6-Passenger',
    merchantReply: {
      dateLabel: '3 weeks ago',
      message:
        'We appreciate your patience, Rachel, and we are glad the $150 credit and Monday dispatch call made it right. We have since added dedicated Saturday WhatsApp dispatch coverage.',
    },
  },
  {
    id: 'rev-9',
    rating: 5,
    title: 'Smooth DMV registration with their 17-digit VIN packet',
    body: 'Was nervous about registering an LSV in California, but the MSO, bill of sale, and FMVSS 500 equipment checklist came neatly tabbed in a folder with the keys. Passed inspection first try.',
    author: 'Jonathan L.',
    location: 'Coronado, CA',
    dateLabel: '1 month ago',
    verified: true,
    topic: 'Post-Purchase Follow-Up',
    modelPurchased: 'Evolution Classic 4 Plus Lithium',
  },
  {
    id: 'rev-10',
    rating: 4,
    title: 'Soundbar shipped two days after the cart, otherwise 5 stars',
    body: 'Ordered the Yamaha Concierge 4 along with the marine soundbar bundle. The cart showed up ahead of schedule in flawless condition, though the soundbar parcel arrived separately two days later via UPS. Great follow-up call confirming both arrived.',
    author: 'Craig S.',
    location: 'The Villages, FL',
    dateLabel: '1 month ago',
    verified: true,
    topic: 'Delivery Promptness',
    modelPurchased: 'Yamaha Drive2 Concierge 4 EFI',
  },
  {
    id: 'rev-11',
    rating: 1,
    title: 'Misunderstanding on card checkout & delayed charger bracket',
    body: 'I initially misunderstood that credit card processing was down for maintenance and had to switch to Zelle, which held up my order two days while my bank raised my transfer limit. Then the wall-mount charger bracket was left out of the box and took an extra week to ship.',
    author: 'Daniel V.',
    location: 'Palm Desert, CA',
    dateLabel: '1 month ago',
    verified: true,
    topic: 'Post-Purchase Follow-Up',
    modelPurchased: 'ICON i40L Lifted Lithium',
    merchantReply: {
      dateLabel: '1 month ago',
      message:
        'We sincerely apologize for the missing wall bracket and transfer friction, Daniel. We overnighted the replacement mount with a complimentary weather cover and now flag card maintenance clearly before checkout.',
    },
  },
  {
    id: 'rev-12',
    rating: 5,
    title: 'Honest advice saved us $1,800 before we even ordered',
    body: 'Called ready to buy a lifted 6-seater, and their specialist asked about our garage depth first—turns out the extended chassis would have been 4 inches too long. Switched to the E-Z-GO Liberty 4-forward-facing and it fits like a glove.',
    author: 'Patricia N.',
    location: 'Kiawah Island, SC',
    dateLabel: '1 month ago',
    verified: true,
    topic: 'Customer Service',
    modelPurchased: 'E-Z-GO Liberty LSV',
  },
];
