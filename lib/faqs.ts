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
      'Freight shipping is calculated and confirmed with you directly after order review, based on your delivery address and the cart you ordered.',
  },
  {
    id: 'payment-methods',
    question: 'What payment methods do you accept?',
    answer:
      'We accept Credit/Debit Card (a secure payment link is emailed after order review), Bank Transfer (ACH/Wire), and Cryptocurrency (which includes an automatic 10% discount on product subtotal). Apple Pay and Chime are also accepted for orders under $1,000. We also offer Pay in 4 financing — 4 equal payments with 25% due at checkout, remaining 3 every 4 weeks.',
  },
  {
    id: 'minimum-order',
    question: 'Is there a minimum order amount?',
    answer: `Yes, the minimum order value is $${SITE.orderRules.minOrder} USD.`,
  },
  {
    id: 'street-legal-lsv',
    question: 'Are your electric carts street-legal?',
    answer:
      'We only mark a model as Street-Legal LSV when the manufacturer has certified it as a Low-Speed Vehicle under FMVSS 500. Street operation remains subject to your local state and municipal road ordinances and DMV registration.',
  },
  {
    id: 'after-order-steps',
    question: 'What happens right after I place an order?',
    answer:
      'Whether you check out via Email or WhatsApp, our system immediately emails an order confirmation receipt. Our dispatch desk then sends your verified payment-details email with a tap-to-copy payment page and receipt confirmation upload link.',
  },
];
