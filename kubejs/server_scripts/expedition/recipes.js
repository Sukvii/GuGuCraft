// Recipes of the extraction dungeon (design doc 04, D4 / D5 / D11 / D12 / D13). Numbers are first-version
// placeholders, pending testing. Tinkers' melting, casting and material recipes are JSON in data/kubejs/recipe/expedition.
ServerEvents.recipes(event => {
    // Expedition gate and permit workbench: brass-stage Create parts (D13)
    event.shaped('guguaddons:expedition_gate', ['BEB', 'PCP', 'BTB'], {
        B: 'create:brass_casing',
        E: 'minecraft:ender_eye',
        P: 'create:precision_mechanism',
        C: 'minecraft:compass',
        T: 'create:electron_tube'
    }).id('guguaddons:expedition/expedition_gate')
    event.shaped('guguaddons:permit_workbench', ['TST', 'BWB', 'B B'], {
        T: 'create:electron_tube',
        S: 'create:brass_sheet',
        B: 'create:brass_casing',
        W: 'minecraft:smithing_table'
    }).id('guguaddons:expedition/permit_workbench')

    // Permits (D5): tier 1 from overworld materials on a Create line; higher tiers need coordinates from the tier below
    const permit = 'kubejs:incomplete_expedition_permit'
    event.recipes.create.sequenced_assembly(['guguaddons:expedition_permit_1'], 'minecraft:paper', [
        event.recipes.create.deploying(permit, [permit, 'create:brass_sheet']),
        event.recipes.create.deploying(permit, [permit, 'create:electron_tube']),
        event.recipes.create.pressing(permit, permit)
    ]).transitionalItem(permit).loops(1).id('guguaddons:expedition/permit_1')
    event.recipes.create.sequenced_assembly(['guguaddons:expedition_permit_2'], 'guguaddons:expedition_permit_1', [
        event.recipes.create.deploying(permit, [permit, 'kubejs:branch_coordinates_t2']),
        event.recipes.create.deploying(permit, [permit, 'create:precision_mechanism']),
        event.recipes.create.pressing(permit, permit)
    ]).transitionalItem(permit).loops(1).id('guguaddons:expedition/permit_2')
    event.recipes.create.sequenced_assembly(['guguaddons:expedition_permit_3'], 'guguaddons:expedition_permit_2', [
        event.recipes.create.deploying(permit, [permit, 'kubejs:branch_coordinates_t3']),
        event.recipes.create.deploying(permit, [permit, 'create:precision_mechanism']),
        event.recipes.create.deploying(permit, [permit, 'kubejs:riftsteel_ingot']),
        event.recipes.create.pressing(permit, permit)
    ]).transitionalItem(permit).loops(1).id('guguaddons:expedition/permit_3')

    // Factory modifier chips (D12): basic permit modifier materials
    const chip = 'kubejs:incomplete_expedition_chip'
    for (const [result, part] of [
        ['kubejs:appraisal_chip', 'minecraft:amethyst_shard'],
        ['kubejs:beacon_chip', 'minecraft:compass'],
        ['kubejs:chrono_chip', 'minecraft:clock'],
        ['kubejs:safekeeping_chip', 'minecraft:chest']
    ]) {
        event.recipes.create.sequenced_assembly([result], 'create:brass_sheet', [
            event.recipes.create.deploying(chip, [chip, part]),
            event.recipes.create.deploying(chip, [chip, 'create:electron_tube']),
            event.recipes.create.pressing(chip, chip)
        ]).transitionalItem(chip).loops(1).id(`guguaddons:expedition/${result.split(':')[1]}`)
    }

    // Raw expedition ore processing in the overworld (D11): crush, then wash or smelt; Tinkers' melting is in JSON
    for (const name of ['riftsteel', 'paradoxium']) {
        // let, not const: KubeJS's Rhino keeps a const declared in a loop body at its first-iteration value
        let raw = `kubejs:raw_${name}`
        let crushed = `kubejs:crushed_raw_${name}`
        let ingot = `kubejs:${name}_ingot`
        let nugget = `kubejs:${name}_nugget`
        event.recipes.create.crushing([crushed, CreateItem.of(crushed, 0.25), CreateItem.of('create:experience_nugget', 0.75)], raw)
            .id(`guguaddons:expedition/crushing/raw_${name}`)
        event.recipes.create.splashing([Item.of(nugget, 9), CreateItem.of(Item.of(nugget, 2), 0.5)], crushed)
            .id(`guguaddons:expedition/splashing/crushed_raw_${name}`)
        event.smelting(ingot, crushed).xp(1.0).id(`guguaddons:expedition/smelting/crushed_raw_${name}`)
        event.blasting(ingot, crushed).xp(1.0).id(`guguaddons:expedition/blasting/crushed_raw_${name}`)
        event.blasting(ingot, raw).xp(1.0).id(`guguaddons:expedition/blasting/raw_${name}`)
        event.shapeless(Item.of(nugget, 9), [ingot]).id(`guguaddons:expedition/${name}_nugget_from_ingot`)
        event.shaped(ingot, ['NNN', 'NNN', 'NNN'], { N: nugget }).id(`guguaddons:expedition/${name}_ingot_from_nuggets`)
        event.shaped(`kubejs:${name}_block`, ['III', 'III', 'III'], { I: ingot }).id(`guguaddons:expedition/${name}_block`)
        event.shapeless(Item.of(ingot, 9), [`kubejs:${name}_block`]).id(`guguaddons:expedition/${name}_ingot_from_block`)
    }
})
