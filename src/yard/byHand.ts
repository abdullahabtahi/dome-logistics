/** The three orders whose trucks are waiting. 104 is left out here, because noticing it is the next step. */
export const BY_HAND = [
  { order: 101, carrier: 1 },
  { order: 102, carrier: 1 },
  { order: 103, carrier: 2 },
] as const
export const CARRIER_ROWS = [
  [1, 'Northway'],
  [2, 'Harbor'],
  [3, 'Ridge'],
] as const
