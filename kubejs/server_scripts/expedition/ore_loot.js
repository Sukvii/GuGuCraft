// Expedition ores drop their raw ore (D11), like kubejs:mythril_ore in loot_table/ore_loot.js
LootJS.modifiers(event => {
    event.addBlockModifier('kubejs:riftsteel_ore').replaceLoot(ItemFilter.ANY, 'kubejs:raw_riftsteel')
    event.addBlockModifier('kubejs:paradoxium_ore').replaceLoot(ItemFilter.ANY, 'kubejs:raw_paradoxium')
})
