// Expedition loot buyer (D4, D20): an Easy NPC humanoid carrying the entity tag global.EXPEDITION.BUYER_TAG
// (/tag <npc> add gugu_expedition_buyer) buys listed valuables for Numismatics coins.
// Right-click with a listed item: sells the held stack. Sneak + right-click: sells every listed item in the inventory.
// Right-click with an empty hand: shows the market (this period's high and low category, the player's prices).
// Unextracted expedition loot (it still carries guguaddons:expedition_loot) is refused.
// Easy NPC's own tools (config wand, mover, presets) are let through so the NPC can still be configured.
// Prices (D20): base price x the market multiplier of the item's category x the player's same-day decay for that item.
const EXPEDITION_BUYER = global.EXPEDITION
const EXPEDITION_MARKET = EXPEDITION_BUYER.MARKET
const EXPEDITION_LOOT_MARK = Java.loadClass('com.gugucraft.guguaddons.registry.ModDataComponents').DUNGEON_LOOT.get()
// Custom stat read by the expedition quest chapter ("first sale")
const EXPEDITION_SOLD_STAT = Java.loadClass('net.minecraft.stats.Stats').CUSTOM
    .get(Java.loadClass('com.gugucraft.guguaddons.registry.ModStats').DUNGEON_VALUABLES_SOLD.get())
const EXPEDITION_SOUND_EVENTS = Java.loadClass('net.minecraft.sounds.SoundEvents')
const EXPEDITION_SOUND_SOURCE = Java.loadClass('net.minecraft.sounds.SoundSource')
const EXPEDITION_COMPOUND_TAG = Java.loadClass('net.minecraft.nbt.CompoundTag')
// Pack-wide currency flow log (D17)
const EXPEDITION_CURRENCY_LOG = Java.loadClass('com.gugucraft.guguaddons.stats.CurrencyLog')
// Same-day sales per player, in the server's persistent data (players' own KubeJS data does not survive a death)
const EXPEDITION_SALES_KEY = 'expedition_buyer_sales'
const EXPEDITION_TREND_MS = EXPEDITION_MARKET.TREND_HOURS * 3600 * 1000

// Categories the market rotates through: those that have valuables, in config order
const EXPEDITION_TREND_CATEGORIES = EXPEDITION_BUYER.VALUABLE_CATEGORIES.filter(category =>
    Object.keys(EXPEDITION_BUYER.VALUABLES).some(id => EXPEDITION_BUYER.VALUABLES[id].category == category))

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

// [high category, low category] of the current period; like the selling game's trend, fixed 6-hour slots
function expeditionTrend() {
    const categories = EXPEDITION_TREND_CATEGORIES
    if (categories.length < 2) return [categories.length ? categories[0] : '', '']
    const slot = Math.floor(Date.now() / EXPEDITION_TREND_MS)
    const high = categories[slot % categories.length]
    let low = categories[(slot * 7 + 3) % categories.length]
    if (low == high) low = categories[(slot + 1) % categories.length]
    return [high, low]
}

function expeditionTrendMultiplier(category, trend) {
    if (category == trend[0]) return EXPEDITION_MARKET.HIGH
    if (category == trend[1]) return EXPEDITION_MARKET.LOW
    return 1
}

// Server local date; same day boundary as the currency log
function expeditionToday() {
    const now = new Date()
    return now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate()
}

// The player's same-day sales (item id -> count). Old days are dropped as soon as a sale or a look happens.
function expeditionSales(player) {
    const data = player.server.persistentData
    let sales = data.getCompound(EXPEDITION_SALES_KEY)
    const today = expeditionToday()
    if (String(sales.getString('day')) != today) {
        sales = new EXPEDITION_COMPOUND_TAG()
        sales.putString('day', today)
        data.put(EXPEDITION_SALES_KEY, sales)
    }
    const key = String(player.uuid)
    if (!sales.contains(key)) sales.put(key, new EXPEDITION_COMPOUND_TAG())
    return sales.getCompound(key)
}

function expeditionUnitPrice(id, soldToday, trend) {
    const valuable = EXPEDITION_BUYER.VALUABLES[id]
    if (!valuable) return 0
    const decay = Math.max(EXPEDITION_MARKET.DECAY_FLOOR, 1 - EXPEDITION_MARKET.DECAY_STEP * soldToday)
    return Math.max(1, Math.round(valuable.price * expeditionTrendMultiplier(valuable.category, trend) * decay))
}

// Sells the stack: returns the coins it earns (counting this player's earlier sales today), -1 for unextracted loot
// and 0 for anything the buyer does not take.
function expeditionSell(stack, sales, trend) {
    if (stack == null || stack.isEmpty()) return 0
    if (stack.has(EXPEDITION_LOOT_MARK)) return -1
    const id = String(stack.id)
    if (!EXPEDITION_BUYER.VALUABLES[id]) return 0
    let sold = sales.getInt(id)
    let total = 0
    for (let i = 0; i < stack.count; i++) {
        total += expeditionUnitPrice(id, sold, trend)
        sold++
    }
    sales.putInt(id, sold)
    return total
}

function expeditionCategoryName(category) {
    return Text.translatable('text.kubejs.expedition_valuables.' + category)
}

// The market as chat lines: the period's high and low category and when it turns, then the player's current price
// of every valuable, grouped by category (the next piece of each; it drops with every piece sold today)
function expeditionShowMarket(player) {
    const trend = expeditionTrend()
    const sales = expeditionSales(player)
    const left = EXPEDITION_TREND_MS - Date.now() % EXPEDITION_TREND_MS
    const hours = Math.floor(left / 3600000)
    const minutes = Math.floor(left % 3600000 / 60000)
    if (trend[0] != '') {
        player.tell(Text.translatable('message.kubejs.expedition_buyer.market',
            expeditionCategoryName(trend[0]).green(), Text.of('×' + EXPEDITION_MARKET.HIGH).green(),
            expeditionCategoryName(trend[1]).red(), Text.of('×' + EXPEDITION_MARKET.LOW).red(),
            String(hours), String(minutes)).gold())
    }
    for (const category of EXPEDITION_TREND_CATEGORIES) {
        // let, not const: KubeJS's Rhino keeps a const declared in a loop body at its first-iteration value
        let name = expeditionCategoryName(category)
        let multiplier = expeditionTrendMultiplier(category, trend)
        let line = Text.of('').append(multiplier > 1 ? name.green() : multiplier < 1 ? name.red() : name.yellow())
            .append(Text.of(': ').gray())
        let first = true
        for (let id of Object.keys(EXPEDITION_BUYER.VALUABLES)) {
            let valuable = EXPEDITION_BUYER.VALUABLES[id]
            if (valuable.category != category) continue
            let sold = sales.getInt(id)
            if (!first) line.append(Text.of(', ').gray())
            first = false
            line.append(Item.of(id).hoverName.copy().white())
            line.append(Text.of(' ' + expeditionUnitPrice(id, sold, trend) + '¤').gold())
            if (sold > 0) line.append(Text.translatable('message.kubejs.expedition_buyer.sold_today', String(sold)).gray())
        }
        player.tell(line)
    }
    player.tell(Text.translatable('message.kubejs.expedition_buyer.market_hint').gray())
}

ItemEvents.entityInteracted(event => {
    const target = event.target
    if (target == null || !target.getTags().contains(EXPEDITION_BUYER.BUYER_TAG)) return
    const player = event.player
    if (String(event.hand) != 'MAIN_HAND' || player.level.isClientSide()) return
    if (String(player.mainHandItem.id).startsWith('easy_npc')) return

    if (!player.isShiftKeyDown() && player.mainHandItem.isEmpty()) {
        expeditionShowMarket(player)
        // cancel() throws immediately, so it comes last
        event.cancel()
    }

    const trend = expeditionTrend()
    const sales = expeditionSales(player)
    let total = 0
    let refused = false
    if (player.isShiftKeyDown()) {
        const inventory = player.inventory
        for (let slot = 0; slot < inventory.getContainerSize(); slot++) {
            // let, not const: KubeJS's Rhino keeps a const declared in a loop body at its first-iteration value
            let stack = inventory.getItem(slot)
            let price = expeditionSell(stack, sales, trend)
            if (price < 0) refused = true
            if (price > 0) {
                total += price
                inventory.setItem(slot, Item.empty)
            }
        }
    } else {
        const stack = player.mainHandItem
        const price = expeditionSell(stack, sales, trend)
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
