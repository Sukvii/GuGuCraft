// Arcane Industry optional node "Compound Ore" below the M11 Fluid Drill (stage compound_ore); see the design doc F4 "Ore processing upgrade: compound ore veins".
// Names and numbers are examples. Veins and drilling are in tech/ore.js, stage locks in stages/arcane_industry.js.
// Every raw ore is crushed first; what it turns into depends on the route the crushed ore is sent down:
// - Overworld: iron (bulk blasting), copper (bulk washing), coal (bulk smoking), zinc (heated leaching), redstone (flotation), lapis (vacuum processing),
//   gold (centrifuge -> amalgam), emerald (centrifuge -> Theurgy liquefaction + incubation), diamond (Coal Blocks pressed under superheat)
// - Nether: quartz (bulk washing), iron (bulk blasting), gold / emerald (centrifuge, as above), diamond (pressed with lava), netherite (Debris Concentrate -> Ancient Debris)
// Bulk blasting / smoking read the vanilla smelting / smoking recipes, so furnaces and smokers make them too; the item lock on the crushed ores covers that
ServerEvents.recipes(event => {
    const RAW = 'kubejs:raw_compound_ore'
    const CRUSHED = 'kubejs:crushed_compound_ore'
    const NETHER_RAW = 'kubejs:raw_nether_compound_ore'
    const NETHER_CRUSHED = 'kubejs:crushed_nether_compound_ore'
    const HEAVY = 'kubejs:heavy_concentrate'
    const DEBRIS = 'kubejs:debris_concentrate'
    const TAILINGS = 'kubejs:tailings'
    const AMALGAM = 'kubejs:gold_amalgam'
    const MERCURY = 'theurgy:mercury_shard'

    // GuGuAddons recipes use NeoForge's fluid ingredient format
    const fluidIn = (fluid, amount) => ({ type: 'neoforge:single', fluid: fluid, amount: amount })
    const repeat = (ingredient, times) => {
        const list = []
        for (let i = 0; i < times; i++) list.push(ingredient)
        return list
    }
    const theurgyItem = (id, count) => ({ type: 'theurgy:item', id: id, count: count || 1 })

    // ---------------------------------------------------------------- Arcane Drill: mechanical crafting, Diamond Drill at the core; no durability, lasts forever once made
    event.recipes.create.mechanical_crafting('kubejs:arcane_drill', [
        'PPPPP',
        'CBDBC',
        ' PPP ',
        '  B  '
    ], {
        P: 'kubejs:arcane_sheet',
        C: 'kubejs:arcane_casing',
        B: 'ars_nouveau:source_gem_block',
        D: 'createoreexcavation:diamond_drill'
    }).id('guguaddons:mechanical_crafting/arcane_drill')

    // ---------------------------------------------------------------- Crushing (both ores): raw ore -> crushed ore x2
    event.recipes.create.crushing([`2x ${CRUSHED}`], RAW).processingTime(400).id('guguaddons:crushing/crushed_compound_ore')
    event.recipes.create.crushing([`2x ${NETHER_CRUSHED}`], NETHER_RAW).processingTime(400).id('guguaddons:crushing/crushed_nether_compound_ore')

    // ================================================================ Overworld routes (per raw ore: 2 crushed ores)
    // Iron: bulk blasting -> 45 Iron Nuggets (10 ingots per raw ore)
    event.smelting('45x minecraft:iron_nugget', CRUSHED).id('guguaddons:smelting/iron_from_crushed_compound_ore')
    // Coal: bulk smoking -> 2 Coal. Create's bulk blasting skips the smoking recipe only when both give the same item, so the same crushed ore
    // gives iron in a blasting fan and coal in a smoking fan
    event.smoking('2x minecraft:coal', CRUSHED).id('guguaddons:smoking/coal_from_crushed_compound_ore')
    // Copper: bulk washing -> 135 Copper Nuggets (15 ingots, 30 per raw ore). More than one stack, so it is split into three outputs (washing allows up to 12)
    event.recipes.create.splashing([
        '64x create:copper_nugget',
        '64x create:copper_nugget',
        '7x create:copper_nugget'
    ], CRUSHED).id('guguaddons:splashing/copper_from_crushed_compound_ore')
    // Zinc: leaching, crushed ore x2 + water -[heated mixing]-> 7 Zinc Ingots
    event.recipes.create.mixing('7x create:zinc_ingot', [`2x ${CRUSHED}`, Fluid.of('minecraft:water', 250)])
        .heated().id('guguaddons:mixing/zinc_from_crushed_compound_ore')
    // Redstone: flotation with ethanol as the frother, crushed ore + 250 mB water + 25 mB ethanol -[mixing]-> 4 Redstone
    event.recipes.create.mixing('4x minecraft:redstone', [CRUSHED, Fluid.of('minecraft:water', 250), Fluid.of('createdieselgenerators:ethanol', 25)])
        .id('guguaddons:mixing/redstone_from_crushed_compound_ore')
    // Lapis: crushed ore + 25 mB Liquid Source -[vacuum processing]-> 3 Lapis Lazuli (the Liquid Source comes from the basin)
    event.custom({
        type: 'guguaddons:vacuumizing',
        ingredients: [{ item: CRUSHED }, fluidIn('kubejs:liquid_source', 25)],
        results: [{ id: 'minecraft:lapis_lazuli', count: 3 }],
        processing_time: 100
    }).id('guguaddons:vacuumizing/lapis_from_crushed_compound_ore')
    // Centrifuge (>= 128 RPM): crushed ore x4 -> Heavy Concentrate + Tailings x3
    event.custom({
        type: 'guguaddons:centrifugation',
        ingredients: repeat({ item: CRUSHED }, 4),
        results: [{ id: HEAVY, count: 1 }, { id: TAILINGS, count: 3 }],
        processing_time: 200,
        minimalRPM: 128
    }).id('guguaddons:centrifugation/crushed_compound_ore')
    // Diamond: carbon crystallised under pressure, Coal Block x4 -[pressurizing, superheated]-> Diamond
    event.custom({
        type: 'guguaddons:pressurizing',
        ingredients: repeat({ item: 'minecraft:coal_block' }, 4),
        results: [{ id: 'minecraft:diamond', count: 1 }],
        heat_requirement: 'superheated',
        processing_time: 200
    }).id('guguaddons:pressurizing/diamond_from_coal_block')

    // ================================================================ Nether routes (per raw ore: 2 crushed ores)
    // Quartz: bulk washing -> 4 Nether Quartz
    event.recipes.create.splashing(['4x minecraft:quartz'], NETHER_CRUSHED).id('guguaddons:splashing/quartz_from_crushed_nether_compound_ore')
    // Iron: bulk blasting -> 30 Iron Nuggets (2/3 of the Overworld ore, enough for a Nether outpost)
    event.smelting('30x minecraft:iron_nugget', NETHER_CRUSHED).id('guguaddons:smelting/iron_from_crushed_nether_compound_ore')
    // Centrifuge (>= 128 RPM): crushed ore x4 -> Heavy Concentrate x2 + Debris Concentrate + Tailings
    event.custom({
        type: 'guguaddons:centrifugation',
        ingredients: repeat({ item: NETHER_CRUSHED }, 4),
        results: [{ id: HEAVY, count: 2 }, { id: DEBRIS, count: 1 }, { id: TAILINGS, count: 1 }],
        processing_time: 200,
        minimalRPM: 128
    }).id('guguaddons:centrifugation/crushed_nether_compound_ore')
    // Diamond: kimberlite carried up by magma, crushed ore x8 + 1000 mB lava -[pressurizing, superheated]-> Diamond (the lava comes from the basin)
    event.custom({
        type: 'guguaddons:pressurizing',
        ingredients: repeat({ item: NETHER_CRUSHED }, 8).concat([fluidIn('minecraft:lava', 1000)]),
        results: [{ id: 'minecraft:diamond', count: 1 }],
        heat_requirement: 'superheated',
        processing_time: 200
    }).id('guguaddons:pressurizing/diamond_from_crushed_nether_compound_ore')
    // Netherite: Debris Concentrate x4 + 500 mB lava -[pressurizing, superheated]-> Ancient Debris; then either vanilla (smelt to scrap,
    // 4 scrap + 4 gold -> ingot) or alchemy (liquefaction + incubation below)
    event.custom({
        type: 'guguaddons:pressurizing',
        ingredients: repeat({ item: DEBRIS }, 4).concat([fluidIn('minecraft:lava', 500)]),
        results: [{ id: 'minecraft:ancient_debris', count: 1 }],
        heat_requirement: 'superheated',
        processing_time: 200
    }).id('guguaddons:pressurizing/ancient_debris_from_debris_concentrate')

    // ================================================================ Shared: Heavy Concentrate, Tailings
    // Gold, amalgamation: Heavy Concentrate + Mercury Shard -[mixing]-> Gold Amalgam -[superheated mixing]-> 14 Gold Ingots, half of the Mercury Shards come back
    event.recipes.create.mixing(AMALGAM, [HEAVY, MERCURY]).id('guguaddons:mixing/gold_amalgam')
    event.custom({
        type: 'create:mixing',
        ingredients: [{ item: AMALGAM }],
        results: [{ id: 'minecraft:gold_ingot', count: 14 }, { id: MERCURY, chance: 0.5 }],
        heat_requirement: 'superheated'
    }).id('guguaddons:mixing/gold_from_gold_amalgam')

    // Tailings: calcined into Alchemical Salt (Mineral) for the incubations below; the rest is milled into sand
    event.custom({
        type: 'theurgy:calcination',
        category: 'misc',
        ingredient: { ingredient: { item: TAILINGS }, count: 1 },
        result: theurgyItem('theurgy:alchemical_salt_mineral'),
        time: 100
    }).id('guguaddons:theurgy/calcination/alchemical_salt_mineral_from_tailings')
    event.recipes.create.milling('minecraft:sand', TAILINGS).id('guguaddons:milling/sand_from_tailings')

    // ---------------------------------------------------------------- Theurgy (compat/theurgy.js removes every Theurgy recipe; these are added back). Solvent: Liquid Source
    // Theurgy's liquefaction takes one item per craft, so one Heavy Concentrate gives one sulfur (the doc's example was two)
    event.custom({
        type: 'theurgy:liquefaction',
        category: 'misc',
        ingredient: { item: HEAVY },
        result: theurgyItem('theurgy:alchemical_sulfur_emerald'),
        solvent: { amount: 100, ingredient: { fluid: 'kubejs:liquid_source' } },
        time: 100
    }).id('guguaddons:theurgy/liquefaction/alchemical_sulfur_emerald')
    event.custom({
        type: 'theurgy:liquefaction',
        category: 'misc',
        ingredient: { item: 'minecraft:ancient_debris' },
        result: theurgyItem('theurgy:alchemical_sulfur_netherite'),
        solvent: { amount: 250, ingredient: { fluid: 'kubejs:liquid_source' } },
        time: 100
    }).id('guguaddons:theurgy/liquefaction/alchemical_sulfur_netherite')

    const incubate = (sulfur, result) => event.custom({
        type: 'theurgy:incubation',
        category: 'misc',
        mercury: { item: MERCURY },
        salt: { item: 'theurgy:alchemical_salt_mineral' },
        sulfur: { item: sulfur },
        result: theurgyItem(result),
        time: 100
    }).id(`guguaddons:theurgy/incubation/${result.split(':')[1]}`)
    incubate('theurgy:alchemical_sulfur_emerald', 'minecraft:emerald')
    incubate('theurgy:alchemical_sulfur_netherite', 'minecraft:netherite_ingot')
})
