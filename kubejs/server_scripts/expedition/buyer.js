// Expedition loot buyer (D4): an Easy NPC humanoid carrying the entity tag global.EXPEDITION.BUYER_TAG
// (/tag <npc> add gugu_expedition_buyer) buys listed valuables for Numismatics coins.
// Right-click with a listed item: sells the held stack. Sneak + right-click: sells every listed item in the inventory.
// Unextracted expedition loot (it still carries guguaddons:expedition_loot) is refused.
// Easy NPC's own tools (config wand, mover, presets) are let through so the NPC can still be configured.
const EXPEDITION_BUYER = global.EXPEDITION
const EXPEDITION_LOOT_MARK = Java.loadClass('com.gugucraft.guguaddons.registry.ModDataComponents').DUNGEON_LOOT.get()
// Custom stat read by the expedition quest chapter ("first sale")
const EXPEDITION_SOLD_STAT = Java.loadClass('net.minecraft.stats.Stats').CUSTOM
    .get(Java.loadClass('com.gugucraft.guguaddons.registry.ModStats').DUNGEON_VALUABLES_SOLD.get())
const EXPEDITION_SOUND_EVENTS = Java.loadClass('net.minecraft.sounds.SoundEvents')
const EXPEDITION_SOUND_SOURCE = Java.loadClass('net.minecraft.sounds.SoundSource')
// Pack-wide currency flow log (D17)
const EXPEDITION_CURRENCY_LOG = Java.loadClass('com.gugucraft.guguaddons.stats.CurrencyLog')

function expeditionPay(player, amount) {
    EXPEDITION_CURRENCY_LOG.record(player, EXPEDITION_CURRENCY_LOG.EXPEDITION_BUYER, amount)
    let left = amount
    for (const [coin, value] of EXPEDITION_BUYER.COIN_DENOMS) {
        // let, not const: KubeJS's Rhino keeps a const declared in a loop body at its first-iteration value
        let count = Math.floor(left / value)
        if (count > 0) {
            player.give(Item.of(coin, count))
            left -= count * value
        }
    }
}

function expeditionPrice(stack) {
    if (stack == null || stack.isEmpty()) return 0
    if (stack.has(EXPEDITION_LOOT_MARK)) return -1
    const price = EXPEDITION_BUYER.BUY_PRICES[String(stack.id)]
    return price ? price * stack.count : 0
}

ItemEvents.entityInteracted(event => {
    const target = event.target
    if (target == null || !target.getTags().contains(EXPEDITION_BUYER.BUYER_TAG)) return
    const player = event.player
    if (String(event.hand) != 'MAIN_HAND' || player.level.isClientSide()) return
    if (String(player.mainHandItem.id).startsWith('easy_npc')) return

    let total = 0
    let refused = false
    if (player.isShiftKeyDown()) {
        const inventory = player.inventory
        for (let slot = 0; slot < inventory.getContainerSize(); slot++) {
            // let, not const: KubeJS's Rhino keeps a const declared in a loop body at its first-iteration value
            let stack = inventory.getItem(slot)
            let price = expeditionPrice(stack)
            if (price < 0) refused = true
            if (price > 0) {
                total += price
                inventory.setItem(slot, Item.empty)
            }
        }
    } else {
        const stack = player.mainHandItem
        const price = expeditionPrice(stack)
        if (price < 0) refused = true
        if (price > 0) {
            total += price
            stack.setCount(0)
        }
    }
    if (refused) {
        player.tell(Text.translatable('message.kubejs.expedition_buyer.unextracted').red())
    }
    if (total > 0) {
        expeditionPay(player, total)
        player['awardStat(net.minecraft.stats.Stat)'](EXPEDITION_SOLD_STAT)
        player.tell(Text.translatable('message.kubejs.expedition_buyer.sold', String(total)).gold())
        // explicit overload: with a null player and string ids Rhino can't pick between Level.playSound variants
        player.level['playSound(net.minecraft.world.entity.player.Player,net.minecraft.core.BlockPos,net.minecraft.sounds.SoundEvent,net.minecraft.sounds.SoundSource,float,float)'](
            null, player.blockPosition(), EXPEDITION_SOUND_EVENTS.VILLAGER_YES, EXPEDITION_SOUND_SOURCE.NEUTRAL, 1.0, 1.0)
    } else if (!refused) {
        player.tell(Text.translatable('message.kubejs.expedition_buyer.nothing').gray())
    }
    // cancel() throws immediately, so it comes last
    event.cancel()
})
