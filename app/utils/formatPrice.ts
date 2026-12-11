export const formatPrice = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  style: 'currency',
}).format;
