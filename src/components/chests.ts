/** Seed chest rarities, from lowest to highest. */
export const RARITIES = ['common', 'rare', 'epic', 'legendary'] as const
export type Rarity = (typeof RARITIES)[number]

export const RARITY_LABEL: Record<Rarity, string> = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' }

/** Chance that one tap upgrades a chest of this rarity to the next one. */
export const UPGRADE_CHANCE: Record<Rarity, number> = { common: 0.55, rare: 0.4, epic: 0.25, legendary: 0 }

/** Seeds inside a chest of each rarity. */
export const CHEST_REWARD: Record<Rarity, number> = { common: 20, rare: 40, epic: 60, legendary: 120 }

/** Taps the player gets to try upgrading a chest. */
export const UPGRADE_TRIES = 3

export const nextRarity = (r: Rarity): Rarity => RARITIES[Math.min(RARITIES.length - 1, RARITIES.indexOf(r) + 1)]

/** Where a quest's chest is at: its rarity now, how each upgrade try went, and whether it's been opened. */
export type ChestState = { rarity: Rarity; tries: ('up' | 'same')[]; opened?: boolean; reward?: number }
