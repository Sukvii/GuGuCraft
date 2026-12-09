// Items, blocks and fluids of the extraction dungeon (design doc 04, art list 05). IDs follow the art list.
// Textures are the final art (2026-11-26, generators in _expedition_art/src); names and numbers are still provisional.

StartupEvents.registry('item', event => {
    // Expedition-only Tinkers' materials: raw ore from expedition ores, processed in the overworld (D11)
    event.create('raw_riftsteel').displayName('Raw Riftsteel')
    event.create('crushed_raw_riftsteel').displayName('Crushed Raw Riftsteel')
    event.create('riftsteel_ingot').displayName('Riftsteel Ingot')
    event.create('riftsteel_nugget').displayName('Riftsteel Nugget')
    event.create('raw_paradoxium').displayName('Raw Paradoxium')
    event.create('crushed_raw_paradoxium').displayName('Crushed Raw Paradoxium')
    event.create('paradoxium_ingot').displayName('Paradoxium Ingot')
    event.create('paradoxium_nugget').displayName('Paradoxium Nugget')

    // Permit materials (D4 class 4, D5): a tier 2 permit needs coordinates from a tier 1 run, and so on
    event.create('branch_coordinates_t2').displayName('Branch Coordinates Disk')
    event.create('branch_coordinates_t3').displayName('Core Sector Coordinates Disk')

    // Keys (D7, D11): vault keycard opens the locked vaults, extraction keycard opens keycard extraction points
    event.create('vault_keycard').displayName('Vault Keycard')
    event.create('extraction_keycard').displayName('Extraction Keycard')

    // Permit modifier materials (D12): three made in the factory, three only found in safes
    event.create('appraisal_chip').displayName('Appraisal Chip')
    event.create('beacon_chip').displayName('Beacon Chip')
    event.create('chrono_chip').displayName('Chrono Chip')
    event.create('safecracker_module').displayName('Safecracker Module')
    event.create('vein_resonator').displayName('Vein Resonator')
    event.create('bounty_tracker').displayName('Bounty Tracker')
    // Safe pocket +1 for the run (D14), made in the factory like the other chips
    event.create('safekeeping_chip').displayName('Safekeeping Chip')
    // Room intel (D12): each guarantees one kind of objective room; only from safes and bosses
    event.create('control_room_log').displayName('Control Room Inspection Log')
    event.create('vault_index').displayName('Restricted Vault Index')
    event.create('custody_ledger').displayName('Custody Ledger')

    // Slot material for the expedition-only Tinkers' slot modifier (D4 class 2)
    event.create('expansion_matrix').displayName('Expansion Matrix')
    // Overlimit materials (D4): sharpness and power past their cap, Rift Plating's defense slots.
    // The plain core drops in tier 2 runs, the greater one in tier 3 runs.
    event.create('overlimit_core').displayName('Overlimit Core')
    event.create('greater_overlimit_core').displayName('Greater Overlimit Core')

    // Valuables (D4 class 3, D11): unstackable
    event.create('lab_notebook').displayName('Lab Notebook').maxStackSize(1)
    event.create('brass_pocket_watch').displayName('Brass Pocket Watch').maxStackSize(1)
    event.create('sealed_sample_vial').displayName('Sealed Sample Vial').maxStackSize(1)
    event.create('legacy_data_drive').displayName('Legacy Data Drive').maxStackSize(1)
    event.create('precision_gauge').displayName('Precision Gauge').maxStackSize(1)
    event.create('institute_trophy').displayName('Institute Annual Trophy').maxStackSize(1)
    event.create('gugu_commemorative_badge').displayName('GuGu Commemorative Badge').maxStackSize(1)
    event.create('gugu_bird_figurine').displayName('GuGu Bird Figurine').maxStackSize(1)

    // Sequenced assembly transitional items (permits, factory chips)
    event.create('incomplete_expedition_permit', 'create:sequenced_assembly').displayName('Incomplete Expedition Permit')
    event.create('incomplete_expedition_chip', 'create:sequenced_assembly').displayName('Incomplete Expedition Chip')
})

StartupEvents.registry('block', event => {
    // Expedition ores: only generated inside expeditions, only breakable there with a Tinkers' tool (D9)
    event.create('riftsteel_ore')
        .displayName('Riftsteel Ore')
        .hardness(4.5).resistance(6.0)
        .stoneSoundType()
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .tagBlock('minecraft:needs_diamond_tool')
    event.create('paradoxium_ore')
        .displayName('Paradoxium Ore')
        .hardness(5.5).resistance(6.0)
        .stoneSoundType()
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .tagBlock('minecraft:needs_diamond_tool')
    event.create('riftsteel_block')
        .displayName('Block of Riftsteel')
        .hardness(5.0).resistance(6.0)
        .soundType('metal')
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .tagBlock('minecraft:needs_iron_tool')
    event.create('paradoxium_block')
        .displayName('Block of Paradoxium')
        .hardness(5.0).resistance(6.0)
        .soundType('metal')
        .requiresTool(true)
        .tagBlock('minecraft:mineable/pickaxe')
        .tagBlock('minecraft:needs_iron_tool')
})

// Molten metals use Tinkers' grey molten texture tinted with the material colour (art list 05, item 18), the way
// Tinkers' own metals do; KubeJS bakes the tint into the fluid and bucket textures.
StartupEvents.registry('fluid', event => {
    for (let [name, display, tint] of [
        ['riftsteel', 'Molten Riftsteel', 0x3FC7C2],
        ['paradoxium', 'Molten Paradoxium', 0xDDA236]
    ]) {
        event.create(`molten_${name}`)
            .displayName(display)
            .stillTexture('tconstruct:fluid/molten/still')
            .flowingTexture('tconstruct:fluid/molten/flowing')
            .tint(tint)
    }
})
