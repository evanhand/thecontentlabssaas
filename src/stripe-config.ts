export interface StripeProduct {
  id: string;
  priceId: string;
  name: string;
  description: string;
  price: number;
  mode: 'payment' | 'subscription';
  features: string[];
  popular?: boolean;
  limits: {
    videoAudits: number;
    competitors: number;
    calendarItems: number;
    contentIdeas: number;
    strategiesPerMonth: number;
    calendarGenerationsPerMonth: number;
  };
}

export const PRODUCTS: StripeProduct[] = [
  {
    id: 'prod_legacy',
    priceId: 'price_1RgOMRRtB0k9odPOHIGxlQ31',
    name: 'Legacy Pro Plan',
    description: 'Legacy Pro plan with full access to all features including 6 competitor analyses, unlimited content audits, and complete strategy generation.',
    price: 69,
    mode: 'subscription',
    features: [
      'Onboarding Questions',
      'Unlimited Video Audits',
      '6 Competitors (60 videos)',
      'Unlimited Content Calendar Items',
      'Full Strategy Generation',
      'Chemist AI Access',
      'Priority Support',
      'Advanced Analytics'
    ],
    limits: {
      videoAudits: 999,
      competitors: 6,
      calendarItems: 999,
      contentIdeas: 999,
      strategiesPerMonth: 999,
      calendarGenerationsPerMonth: 999
    }
  },
  {
    id: 'prod_starter',
    priceId: 'price_1RqaeLRtB0k9odPOKEpmbTFs', // Replace with your actual Stripe Price ID
    name: 'Starter Plan',
    description: 'Includes 12 video audits, 4 competitor analyses, 21 content ideas, full strategy generation, and Chemist access. Perfect for creators ready to level up their content.',
    price: 34,
    mode: 'subscription',
    features: [
      'Onboarding Questions',
      '12 Video Audits',
      '4 Competitors (40 videos)',
      '21 Content Calendar Items',
      'Full Strategy Generation',
      'Chemist AI Access',
    ],
    popular: true,
    limits: {
      videoAudits: 12,
      competitors: 4,
      calendarItems: 21,
      contentIdeas: 50,
      strategiesPerMonth: 1,
      calendarGenerationsPerMonth: 1
    }
  },
  {
    id: 'prod_pro',
    priceId: 'price_1RqaexRtB0k9odPOKE7dNYba', // Replace with your actual Stripe Price ID
    name: 'Pro Plan',
    description: 'Get 30 video audits, 6 competitor analyses, 30 content ideas, full access to strategy tools, and Chemist. Built for high-volume creators and growing teams who want real results.',
    price: 69,
    mode: 'subscription',
    features: [
      'Onboarding Questions',
      '30 Video Audits',
      '6 Competitors (60 videos)',
      '30 Content Calendar Items',
      'Full Strategy Generation',
      'Chemist AI Access',
      'Priority Support',
      'Advanced Analytics',
    ],
    limits: {
      videoAudits: 30,
      competitors: 6,
      calendarItems: 30,
      contentIdeas: 999,
      strategiesPerMonth: 999,
      calendarGenerationsPerMonth: 999
    }
  }
];

export const getProductById = (id: string): StripeProduct | undefined => {
  return PRODUCTS.find(product => product.id === id);
};

export const getProductByPriceId = (priceId: string): StripeProduct | undefined => {
  return PRODUCTS.find(product => product.priceId === priceId);
};