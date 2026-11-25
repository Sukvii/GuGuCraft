// Shared config of the extraction dungeon (design doc 04 "搜打撤副本"). Server scripts read it through
// global.EXPEDITION (client / server scripts cannot assign to global).
// The dungeon itself (runs, map, mobs, containers, permits) is GuGuAddons; this pack side adds the loot items,
// the two expedition-only Tinkers' materials, recipes and the loot buyer.
global.EXPEDITION = {
    // Expedition-only Tinkers' materials (D4). Numbers are first-version placeholders, pending testing.
    MATERIALS: ['riftsteel', 'paradoxium'],

    // Valuables (D4 class 3): unstackable, sold to the loot buyer for Numismatics coins.
    VALUABLES: [
        'lab_notebook', 'brass_pocket_watch', 'sealed_sample_vial', 'legacy_data_drive',
        'precision_gauge', 'institute_trophy', 'gugu_commemorative_badge', 'gugu_bird_figurine'
    ],

    // Loot buyer (D4): an Easy NPC humanoid carrying this entity tag buys what the player holds
    // (sneak to sell every listed item in the inventory). Prices are in spurs (1 spur = 1¤).
    BUYER_TAG: 'gugu_expedition_buyer',
    BUY_PRICES: {
        'kubejs:lab_notebook': 120,
        'kubejs:brass_pocket_watch': 180,
        'kubejs:sealed_sample_vial': 220,
        'kubejs:legacy_data_drive': 300,
        'kubejs:precision_gauge': 360,
        'kubejs:institute_trophy': 600,
        'kubejs:gugu_commemorative_badge': 450,
        'kubejs:gugu_bird_figurine': 800
    },
    COIN_DENOMS: [
        ['numismatics:sun', 4096],
        ['numismatics:crown', 512],
        ['numismatics:cog', 64],
        ['numismatics:sprocket', 16],
        ['numismatics:bevel', 8],
        ['numismatics:spur', 1]
    ]
}
