import { SITE } from './site';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const STORE_FAQS: FaqItem[] = [
  {
    id: 'shipping-calculation',
    question: 'How is golf cart shipping calculated?',
    answer:
      'Shipping is calculated automatically in your cart and at checkout using your 5-digit US ZIP code, vehicle wheelbase/weight class (standard 2/4-seater vs. extended 6-seater), or parcel/LTL weight tier for accessories. You see the exact published carrier rate before placing your order.',
  },
  {
    id: 'payment-methods',
    question: 'What payment methods do you accept?',
    answer:
      'We currently accept Bank Transfer (ACH/Wire), Apple Pay, Chime, Zelle, Cash App, Pay in 4 Financing, and Cryptocurrency (which includes an automatic 10% discount on product subtotal). Credit and debit card processing is temporarily under scheduled maintenance.',
  },
  {
    id: 'pay-in-4',
    question: 'How does Pay in 4 Financing work?',
    answer:
      'Select Pay in 4 at checkout to split your order total into 4 equal installments — 25% due upon approval to reserve your cart and carrier pickup window, followed by three equal bi-weekly installments.',
  },
  {
    id: 'minimum-order',
    question: 'Is there a minimum order amount?',
    answer: `Yes, the minimum order value is $${SITE.orderRules.minOrder} USD across golf carts, lithium conversion kits, and accessory bundles.`,
  },
  {
    id: 'street-legal-lsv',
    question: 'Are your electric carts street-legal?',
    answer:
      'Models marked Street-Legal LSV include FMVSS 500 safety equipment (headlights, turn signals, DOT windshield, mirrors, 3-point seatbelts, and a 17-digit VIN). Street operation remains subject to your local state and municipal road ordinances and DMV registration.',
  },
  {
    id: 'after-order-steps',
    question: 'What happens right after I place an order?',
    answer:
      'Whether you check out via Email or WhatsApp, our system immediately emails an order confirmation receipt. Our dispatch desk then sends your verified payment-details email with a tap-to-copy payment page and receipt confirmation upload link.',
  },
];
