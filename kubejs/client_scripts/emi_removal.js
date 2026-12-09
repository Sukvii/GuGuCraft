RecipeViewerEvents.removeEntries('item', event => {
    event.remove('kaleidoscope_cookery:tomato_seed')
    event.remove('kaleidoscope_cookery:tomato')
    event.remove('farmersdelight:rice')
    event.remove('pantographsandwires:iron_rod')
    // Sequenced assembly transitional items (kubejs:incomplete_*); startup_scripts/creative_tab.js hides them from the creative tab too
    Ingredient.of('/^kubejs:incomplete_/').itemIds.forEach(id => {
        event.remove(id)
    })
    Ingredient.of('/^create_ae2recipes:.*$/').itemIds.forEach(id => {
        event.remove(id)
    })
    Ingredient.of('/^displaydelight:(?!(?:food_plate|small_food_plate)$).*$/').itemIds.forEach(id => {
        event.remove(id)
    })

    const visibleTheurgyItems = new Set([
        'theurgy:calcination_oven',
        'theurgy:pyromantic_brazier',
        'theurgy:sal_ammoniac_tank',
        'theurgy:liquefaction_cauldron',
        'theurgy:purified_gold',
        'theurgy:sal_ammoniac_accumulator',
        'theurgy:sal_ammoniac_bucket',
        // Arcane Industry M7-M10
        'theurgy:distiller',
        'theurgy:mercury_catalyst',
        'theurgy:mercury_shard',
        'theurgy:caloric_flux_emitter',
        'theurgy:alchemical_sulfur_deepslate',
        'theurgy:sulfuric_flux_emitter',
        'theurgy:reformation_source_pedestal',
        'theurgy:reformation_target_pedestal',
        'theurgy:reformation_result_pedestal',
        'theurgy:incubator',
        'theurgy:incubator_mercury_vessel',
        'theurgy:incubator_salt_vessel',
        'theurgy:incubator_sulfur_vessel',
        // Sculk Acoustics M6 / M9
        'theurgy:fermentation_vat',
        'theurgy:digestion_vat'
    ])

    Ingredient.of('/^theurgy:.*$/').itemIds.forEach(id => {
        if (!visibleTheurgyItems.has(id)) {
            event.remove(id)
        }
    })
})
