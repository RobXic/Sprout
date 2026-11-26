import type { Profile } from './Profile'

/** Sprout Bloom prices. Change CURRENCY to your store's currency sign. */
export const CURRENCY = '$'
export const MONTHLY = 79
export const YEARLY = 699

/** Yearly vs paying monthly for 12 months. */
export const YEAR_AT_MONTHLY = MONTHLY * 12 // 948
export const YEARLY_SAVES = YEAR_AT_MONTHLY - YEARLY // 249
export const YEARLY_SAVE_PCT = Math.round((YEARLY_SAVES / YEAR_AT_MONTHLY) * 100) // 26
export const YEARLY_PER_MONTH = Math.round((YEARLY / 12) * 100) / 100 // 58.25

export const money = (n: number) => `${CURRENCY}${Number.isInteger(n) ? n : n.toFixed(2)}`

export type BloomPlan = 'monthly' | 'yearly'
export type BloomMembership = { plan: BloomPlan; since: string }

export const isBloom = (p: Pick<Profile, 'bloom'>) => !!p.bloom
