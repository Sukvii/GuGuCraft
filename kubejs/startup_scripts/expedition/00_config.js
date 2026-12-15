// Shared config of the extraction dungeon (design doc 04 "搜打撤副本"). Server scripts read it through
// global.EXPEDITION (client / server scripts cannot assign to global).
// The dungeon itself (runs, map, mobs, containers, permits) is GuGuAddons; this pack side adds the loot items,
// the two expedition-only Tinkers' materials, recipes and the loot buyer.
global.EXPEDITION = {
    // Expedition-only Tinkers' materials (D4). Numbers are first-version placeholders, pending testing.
    MATERIALS: ['riftsteel', 'paradoxium'],

    // Valuables (D4 class 3, D20): unstackable, sold to the loot buyer for Numismatics coins.
    // category: valuables category (VALUABLE_CATEGORIES). A room's valuables boxes mostly yield its own category,
    //           'collection' only drops in objective rooms, safes, bosses and vaults; the buyer's market moves by
    //           category.
    // price:    base buy price in spurs (1 spur = 1¤).
    // loot:     weight in the expedition loot tables; minTier: lowest voucher tier it drops in.
    // ~/Coding/_gugu_work/expedition/pack_data.py builds the loot tables from these lines: keep one valuable per
    // line, and re-run it after a change.
    VALUABLES: {
        'kubejs:lab_notebook': { category: 'records', price: 120, loot: 10, minTier: 1 },
        'kubejs:brass_pocket_watch': { category: 'personal', price: 180, loot: 8, minTier: 1 },
        'kubejs:sealed_sample_vial': { category: 'samples', price: 220, loot: 7, minTier: 1 },
        'kubejs:legacy_data_drive': { category: 'electronics', price: 300, loot: 6, minTier: 1 },
        'kubejs:precision_gauge': { category: 'instruments', price: 360, loot: 5, minTier: 1 },
        'kubejs:institute_trophy': { category: 'office', price: 600, loot: 3, minTier: 1 },
        'kubejs:gugu_commemorative_badge': { category: 'office', price: 450, loot: 4, minTier: 1 },
        'kubejs:gugu_bird_figurine': { category: 'office', price: 800, loot: 2, minTier: 1 }
    },
    // Valuables categories (D20), named by lang key text.kubejs.expedition_valuables.<category>. Rooms carry theirs
    // in the GuGuAddons theme ("valuables" of each room).
    VALUABLE_CATEGORIES: ['stock', 'personal', 'office', 'records', 'instruments', 'samples', 'electronics',
        'minerals', 'medical', 'botany', 'energy', 'collection'],

    // Loot buyer (D4): an Easy NPC humanoid carrying this entity tag buys what the player holds
    // (sneak to sell every listed item in the inventory; empty hand shows the market).
    BUYER_TAG: 'gugu_expedition_buyer',
    // Buyer market (D20), provisional numbers. Every TREND_HOURS one category with valuables pays HIGH times the
    // price and another LOW times. Each piece of the same valuable a player sells on the same day (server local
    // date) pays DECAY_STEP less, down to DECAY_FLOOR of the price; the next day starts fresh.
    MARKET: { TREND_HOURS: 6, HIGH: 1.5, LOW: 0.7, DECAY_STEP: 0.1, DECAY_FLOOR: 0.5 },
    COIN_DENOMS: [
        ['numismatics:sun', 4096],
        ['numismatics:crown', 512],
        ['numismatics:cog', 64],
        ['numismatics:sprocket', 16],
        ['numismatics:bevel', 8],
        ['numismatics:spur', 1]
    ]
}
