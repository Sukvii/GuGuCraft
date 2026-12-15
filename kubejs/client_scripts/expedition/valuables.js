// Valuables category line in the tooltip (D20): a room's valuables boxes mostly yield its own category, and the loot
// buyer's market raises or lowers prices by category. The list is global.EXPEDITION.VALUABLES (startup config).
ItemEvents.modifyTooltips(event => {
    const valuables = global.EXPEDITION.VALUABLES
    for (const id of Object.keys(valuables)) {
        // let, not const: KubeJS's Rhino keeps a const declared in a loop body at its first-iteration value
        let category = Text.translatable('text.kubejs.expedition_valuables.' + valuables[id].category)
        event.add(id, [Text.translatable('tooltip.kubejs.expedition_valuables.category', category).gray()])
    }
})
