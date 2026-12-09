ServerEvents.recipes(event => {

    event.remove({ mod: 'createoreexcavation', type: 'createoreexcavation:vein' })
    event.remove({ mod: 'createoreexcavation', type: 'createoreexcavation:drilling' })
    event.remove({ mod: 'createoreexcavation', type: 'createoreexcavation:extracting' })

    event.recipes.createoreexcavation.vein('{"translate": "kubejs.vein.mythril", "fallback": "Mythril Vein"}', 'kubejs:mythril_ore')
        .placement(128, 32, 987654321)
        .biomeWhitelist('minecraft:is_overworld')
        .id('kubejs:vein_mythril_ore')

    event.recipes.createoreexcavation.drilling(coeutil.processingOutput('kubejs:raw_mythril', 0.5), 'kubejs:vein_mythril_ore', 120)
        .fluid('100x #c:fuel')
        .id('kubejs:drilling_mythril_ore')

    event.recipes.createoreexcavation.vein('{"translate": "kubejs.vein.mythril_solvent", "fallback": "Mythril Solvent Vein"}', 'kubejs:mythril_solvent_bucket')
        .placement(64, 16, 123456789)
        .biomeWhitelist('minecraft:is_overworld')
        .id('kubejs:vein_mythril_solvent')

    // The drilling fluid is ethanol (F3: the ethanol byproduct of M1 distillation now feeds the drills); only the Netherite Drill works, so the netherite line stays useful
    event.recipes.createoreexcavation.extracting(Fluid.of('kubejs:mythril_solvent', 200), 'kubejs:vein_mythril_solvent', 60)
        .fluid('50x createdieselgenerators:ethanol')
        .drill('createoreexcavation:netherite_drill')
        .id('kubejs:drilling_mythril_solvent')

    // ---------------------------------------------------------------- F4 optional node "Compound Ore" (stage compound_ore; numbers are examples)
    // One vein, one raw ore, many processing routes (recipes/arcane_industry/compound_ore.js). Veins are infinite and allow any number of drills (pack config),
    // so a team fills one chunk with drills. Drilling recipes cannot be stage-locked: the item locks on the Arcane Drill and the raw ores gate them instead.
    // A drill's progress per tick is floor(RPM / 30) and its stress is the recipe stress x RPM, so at 256 RPM one drill takes 1/8 of the base time
    event.recipes.createoreexcavation.vein('{"translate": "kubejs.vein.compound_ore", "fallback": "Compound Ore Vein"}', 'kubejs:raw_compound_ore')
        .placement(128, 32, 314159265)
        .biomeWhitelist('minecraft:is_overworld')
        .id('kubejs:vein_compound_ore')

    // Overworld: 600 ticks, 256 su/RPM (960 raw ore and 65536 su per hour at 256 RPM)
    event.recipes.createoreexcavation.drilling('kubejs:raw_compound_ore', 'kubejs:vein_compound_ore', 600)
        .drill('#kubejs:compound_ore_drills')
        .stress(256)
        .id('kubejs:drilling_compound_ore')

    event.recipes.createoreexcavation.vein('{"translate": "kubejs.vein.nether_compound_ore", "fallback": "Nether Compound Ore Vein"}', 'kubejs:raw_nether_compound_ore')
        .placement(96, 24, 271828182)
        .biomeWhitelist('minecraft:is_nether')
        .id('kubejs:vein_nether_compound_ore')

    // Nether: 800 ticks, 384 su/RPM, 100 mB of lava per drilling (pumped endlessly from a Nether lava sea with a hose pulley)
    event.recipes.createoreexcavation.drilling('kubejs:raw_nether_compound_ore', 'kubejs:vein_nether_compound_ore', 800)
        .drill('#kubejs:compound_ore_drills')
        .stress(384)
        .fluid('100x minecraft:lava')
        .id('kubejs:drilling_nether_compound_ore')

    // F5 M8: the Resonant Drill yields x4 on both veins with the same time, stress and lava (the Resonant tier keeps pace with the Resonant press on UF).
    // A drill picks the usable recipe with the highest priority; the base recipes above also accept the Resonant Drill (kubejs:compound_ore_drills)
    event.recipes.createoreexcavation.drilling('4x kubejs:raw_compound_ore', 'kubejs:vein_compound_ore', 600)
        .drill('kubejs:resonant_drill')
        .stress(256)
        .priority(1)
        .id('kubejs:drilling_compound_ore_resonant')

    event.recipes.createoreexcavation.drilling('4x kubejs:raw_nether_compound_ore', 'kubejs:vein_nether_compound_ore', 800)
        .drill('kubejs:resonant_drill')
        .stress(384)
        .fluid('100x minecraft:lava')
        .priority(1)
        .id('kubejs:drilling_nether_compound_ore_resonant')
})
