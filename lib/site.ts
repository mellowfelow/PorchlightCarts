// Single source of truth for Porchlight Carts (WebForge Rule 2)
// Connecting a custom domain later is a one-line change to SITE.domain below,
// followed by `npm run gen` to regenerate all agent-ready and SEO files.

export interface PaymentMethodConfig {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  available: boolean;
  maintenanceNote?: string;
  discountPercent?: number;
  opening: string;
  closing: string;
}

export const SITE = {
  // Change this single line when connecting a new production domain
  domain: 'porchlightcarts.com',
  name: 'Porchlight Carts',
  slug: 'porchlight-carts',
  tagline: 'Street-Legal Electric & Custom Golf Carts, Delivered Nationwide',
  description:
    'Shop golf carts for sale across the USA. Street-legal LSVs, lifted 4- and 6-passenger electric carts, EFI gas carts, and lithium kits.',
  primaryKeyword: 'Golf Carts For Sale',
  indexNowKey: 'plc7e4b2a9d18c4f63a8b90e3d1c5f20a4',

  // TODO(owner): placeholder contact info — replace with real phone/email once the owner provides them (Zoho not yet set up).
  contact: {
    email: 'sales@porchlightcarts.com',
    orderEmail: 'orders@porchlightcarts.com',
    wholesaleEmail: 'sales@porchlightcarts.com',
    phoneDisplay: '+1 626 686-4650',
    phoneHref: 'tel:+16266864650',
    whatsappDigits: '16266864650',
    location: 'United States',
    countryCode: 'US',
    hours: 'Mon–Sat, 8:00 AM – 7:00 PM PT',
  },

  orderRules: {
    minOrder: 200,
    cryptoDiscountPercent: 10,
    priceDisplayNote: 'Prices shown in USD excluding tax and calculated freight shipping.',
    payIn4Enabled: false,
    payIn4Installments: 4,
  },

  // Top-level navigation bar menu — mirrors data/taxonomy.json's real navigation.
  // "children" (and nested "children" for a labeled sub-group) renders as a dropdown in Nav.tsx.
  menu: [
    {
      label: 'Shop',
      href: '/shop/',
      children: [
        { label: 'Shop All', href: '/shop/' },
        { label: 'New Golf Carts', href: '/shop/new/' },
        { label: 'Used Golf Carts', href: '/shop/used/' },
        { label: 'Street-Legal (LSV)', href: '/shop/street-legal/' },
        { label: 'Utility', href: '/shop/utility/' },
        {
          label: 'By Seats',
          children: [
            { label: '2 Seater', href: '/shop/2-seater/' },
            { label: '4 Seater', href: '/shop/4-seater/' },
            { label: '6 Seater', href: '/shop/6-seater/' },
          ],
        },
        {
          label: 'By Power',
          children: [
            { label: 'Electric', href: '/shop/electric/' },
            { label: 'Gas', href: '/shop/gas/' },
          ],
        },
      ],
    },
    { label: 'Parts & Accessories', href: '/parts-and-accessories/' },
    { label: 'Blog', href: '/blog/' },
    { label: 'About Us', href: '/about/' },
    { label: 'Contact', href: '/contact/' },
  ],

  forms: {
    // 'smtp' (default, nodemailer) or 'resend' (opt-in, verified domain)
    provider: 'smtp' as 'smtp' | 'resend',
  },

  chat: {
    tawkPropertyId: process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID || '',
    tawkWidgetId: process.env.NEXT_PUBLIC_TAWK_WIDGET_ID || '',
  },

  // Unified Reply Portal & Light-Mode Email Theme Config
  reply: {
    enabled: true,
    orderPrefix: 'PLC',
    brand: {
      primary: '#1B4332',       // Fairway Pine (accent only)
      accent: '#B47B2B',        // Porchlight Brass
      headerDark: '#14261E',    // Deep Evergreen header band for light-mode emails
      surface: '#FAFAF7',
      ink: '#161B18',
    },
    currency: {
      code: 'USD',
      symbol: '$',
      locale: 'en-US',
    },
    headerTagline: 'Nationwide Golf Carts & Neighborhood Electric Vehicles',
    dispatchLogisticsLine:
      'Orders dispatch via insured enclosed/open auto freight (golf carts) or ground parcel/LTL (accessories) across the contiguous United States once payment clears.',
    paymentHoldHours: 48,
    paymentMethods: [
      {
        id: 'bank-transfer',
        label: 'Bank Transfer (ACH / Wire)',
        shortLabel: 'Bank Transfer',
        description: 'Direct US bank transfer or wire. Official routing & account details are sent after order review.',
        available: true,
        opening:
          'Thank you for placing your order with Porchlight Carts. Please complete your bank transfer using the verified details below and include your order number in the memo field.',
        closing:
          'Once your transfer is initiated, upload your confirmation receipt using the button below so our dispatch desk can lock in your carrier pickup window.',
      },
      {
        id: 'apple-pay',
        label: 'Apple Pay',
        shortLabel: 'Apple Pay',
        description: 'Fast Apple Cash / Apple Pay transfer verified by our dispatch desk.',
        available: true,
        opening:
          'Thank you for ordering with Porchlight Carts. Your Apple Pay settlement details are listed below—please include your order number in the note.',
        closing:
          'After sending your Apple Pay transfer, upload a quick screenshot using the confirmation link below so we can immediately release your order for scheduling.',
      },
      {
        id: 'chime',
        label: 'Chime',
        shortLabel: 'Chime',
        description: 'Instant Chime Pay Anyone transfer with zero card fees.',
        available: true,
        opening:
          'Thank you for your order with Porchlight Carts. Send your Chime payment using the verified tag below and reference your order number.',
        closing:
          'Upload a screenshot of your completed Chime transfer via the confirmation button below to begin fulfillment.',
      },
      {
        id: 'zelle',
        label: 'Zelle',
        shortLabel: 'Zelle',
        description: 'Direct bank-to-bank Zelle transfer with instant clearing.',
        available: true,
        opening:
          'Thank you for ordering from Porchlight Carts. Please send your Zelle transfer using the verified recipient information below, noting your order number in the memo.',
        closing:
          'Once sent, submit your Zelle confirmation screenshot below and we will verify receipt and confirm your delivery schedule.',
      },
      {
        id: 'cashapp',
        label: 'Cash App',
        shortLabel: 'Cash App',
        description: 'Direct Cash App transfer using our verified $Cashtag.',
        available: true,
        opening:
          'Thank you for choosing Porchlight Carts. Use the verified Cash App details below to settle your order and include your order number in the For line.',
        closing:
          'Submit your Cash App receipt screenshot via the confirmation page below so our team can move your cart into pre-delivery inspection.',
      },
      {
        id: 'crypto',
        label: 'Cryptocurrency (10% Off)',
        shortLabel: 'Crypto (10% Off)',
        description: 'Automatic 10% discount on BTC, ETH, USDT, or USDC settlement.',
        available: true,
        discountPercent: 10,
        opening:
          'Thank you for ordering with Porchlight Carts. Your 10% cryptocurrency discount has been applied. Send the exact amount shown below to the designated wallet address.',
        closing:
          'After broadcasting your transaction, upload your transaction hash or screenshot using the confirmation link below for priority dispatch.',
      },
      {
        id: 'pay-in-4',
        label: 'Pay in 4 Financing',
        shortLabel: 'Pay in 4',
        description: 'Not yet available — a financing plan has not been set up.',
        available: false,
        maintenanceNote: 'Not yet available',
        opening: '',
        closing: '',
      },
      {
        id: 'credit-card',
        label: 'Credit / Debit Card',
        shortLabel: 'Credit Card',
        description: 'Card processing is temporarily under scheduled maintenance. Please select Bank Transfer, Zelle, Apple Pay, Cash App, Chime, or Crypto (10% off).',
        available: false,
        maintenanceNote: 'Under maintenance',
        opening: '',
        closing: '',
      },
    ] as PaymentMethodConfig[],
  },

  compliance: {
    lsvDisclaimer:
      'Street-legal Low-Speed Vehicle (LSV) operation is subject to state and municipal ordinances, posted speed limits (typically 35 mph or less), VIN registration, and local insurance requirements. Buyers are responsible for verifying local road-use regulations prior to operation.',
  },
} as const;

export function getBaseUrl(): string {
  if (typeof process !== 'undefined' && process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  return `https://${SITE.domain}`;
}
