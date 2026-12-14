export type CheckoutInfo = {
  firstName: string;
  lastName: string;
  postalCode: string;
};

export const CheckoutData = {
  valid: { firstName: 'Murillo', lastName: 'Oliveira', postalCode: '12345-000' },
} as const satisfies Record<string, CheckoutInfo>;

export const TAX_RATE = 0.08;
