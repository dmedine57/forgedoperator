// Stripe configuration constants
// Maps plan IDs to Stripe price IDs (live mode)

export const STRIPE_PRICES = {
  monthly: 'price_1SjvFOHfxNYUV7BJ3orSDTl8',
  quarterly: 'price_1SjvFdHfxNYUV7BJz3rMaBa3',
  yearly: 'price_1SjvFqHfxNYUV7BJsR4ZGSlN',
} as const;

export const STRIPE_PRODUCTS = {
  monthly: 'prod_ThJtsl5qgcfP68',
  quarterly: 'prod_ThJtoDVcKbPF2n',
  yearly: 'prod_ThJtaaUpdq9hnW',
} as const;

export type StripePlanId = keyof typeof STRIPE_PRICES;

// Plan display information
export const PLAN_DETAILS = [
  {
    id: 'monthly' as StripePlanId,
    name: 'Monthly',
    price: '$9',
    period: '/month',
    features: ['Full workout access', 'Weekly schedules', 'Progress tracking'],
  },
  {
    id: 'quarterly' as StripePlanId,
    name: '3 Months',
    price: '$23',
    period: '/3 months',
    badge: 'SAVE 15%',
    features: ['Full workout access', 'Weekly schedules', 'Progress tracking', 'Priority support'],
  },
  {
    id: 'yearly' as StripePlanId,
    name: 'Annual',
    price: '$89',
    period: '/year',
    badge: 'BEST VALUE',
    features: ['Full workout access', 'Weekly schedules', 'Progress tracking', 'Priority support', 'Exclusive content'],
  },
];

// Trial duration in days
export const TRIAL_DAYS = 10;
