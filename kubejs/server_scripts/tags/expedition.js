// Tags of the extraction dungeon (design doc 04). GuGuAddons reads the guguaddons:expedition_* tags.
ServerEvents.tags('item', event => {
    for (const name of ['riftsteel', 'paradoxium']) {
        event.add(`c:ingots/${name}`, `kubejs:${name}_ingot`)
        event.add('c:ingots', `kubejs:${name}_ingot`)
        event.add(`c:nuggets/${name}`, `kubejs:${name}_nugget`)
        event.add('c:nuggets', `kubejs:${name}_nugget`)
        event.add(`c:raw_materials/${name}`, `kubejs:raw_${name}`)
        event.add('c:raw_materials', `kubejs:raw_${name}`)
        event.add(`c:storage_blocks/${name}`, `kubejs:${name}_block`)
        event.add(`c:ores/${name}`, `kubejs:${name}_ore`)
        event.add('create:crushed_raw_materials', `kubejs:crushed_raw_${name}`)
    }

    // Search reveal time and slot colour (D11): untagged items count as common
    event.add('guguaddons:expedition_rarity/uncommon', [
        'kubejs:lab_notebook', 'kubejs:brass_pocket_watch', 'kubejs:appraisal_chip', 'kubejs:beacon_chip',
        'kubejs:chrono_chip', 'kubejs:safekeeping_chip', 'kubejs:extraction_keycard', 'kubejs:raw_riftsteel'
    ])
    event.add('guguaddons:expedition_rarity/rare', [
        'kubejs:sealed_sample_vial', 'kubejs:legacy_data_drive', 'kubejs:precision_gauge', 'kubejs:vault_keycard',
        'kubejs:riftsteel_ingot', 'kubejs:raw_paradoxium'
    ])
    event.add('guguaddons:expedition_rarity/epic', [
        'kubejs:gugu_commemorative_badge', 'kubejs:institute_trophy', 'kubejs:paradoxium_ingot',
        'kubejs:branch_coordinates_t2', 'kubejs:safecracker_module', 'kubejs:vein_resonator', 'kubejs:bounty_tracker',
        'kubejs:control_room_log', 'kubejs:vault_index', 'kubejs:custody_ledger', 'kubejs:overlimit_core'
    ])
    event.add('guguaddons:expedition_rarity/legendary', [
        'kubejs:gugu_bird_figurine', 'kubejs:branch_coordinates_t3', 'kubejs:expansion_matrix',
        'kubejs:greater_overlimit_core'
    ])
})

ServerEvents.tags('block', event => {
    for (const name of ['riftsteel', 'paradoxium']) {
        event.add(`c:storage_blocks/${name}`, `kubejs:${name}_block`)
        event.add(`c:ores/${name}`, `kubejs:${name}_ore`)
        // Expedition ores are the only blocks players may break inside an expedition (D9)
        event.add('guguaddons:expedition_breakable', `kubejs:${name}_ore`)
    }
})

ServerEvents.tags('fluid', event => {
    for (const name of ['riftsteel', 'paradoxium']) {
        event.add(`c:molten_${name}`, [`kubejs:molten_${name}`, `kubejs:flowing_molten_${name}`])
        event.add('tconstruct:tooltips/metal', [`kubejs:molten_${name}`])
    }
})
