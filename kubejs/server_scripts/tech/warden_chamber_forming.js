// Sculk Acoustics M10: forming the Warden Resonance Chamber with a wrench (the definition in startup_scripts/sculk_acoustics/warden_chamber.js turns off MBD2's automatic forming)
// Right-click an unformed controller with FORM_TOOL: if the structure is complete, the outer ring of structure blocks bursts into block particles
// with one generic break sound, and the chamber forms in the same tick. An incomplete structure only shows a hint.
// Only the outer ring gets particles: the center column sits behind glass, and fewer particles are cheaper
(() => {
    const cfg = global.SCULK_ACOUSTICS.WARDEN_CHAMBER
    const $MachineBlockEntity = Java.loadClass('com.lowdragmc.mbd2.common.blockentity.MachineBlockEntity')
    const $MultiblockWorldSavedData = Java.loadClass('com.lowdragmc.mbd2.api.pattern.MultiblockWorldSavedData')
    const $InteractionHand = Java.loadClass('net.minecraft.world.InteractionHand')
    const $Direction = Java.loadClass('net.minecraft.core.Direction')
    const $BlockParticleOption = Java.loadClass('net.minecraft.core.particles.BlockParticleOption')
    const $ParticleTypes = Java.loadClass('net.minecraft.core.particles.ParticleTypes')
    const $SoundEvents = Java.loadClass('net.minecraft.sounds.SoundEvents')
    const $SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
    const PLAY_SOUND = 'playSound(net.minecraft.world.entity.player.Player,net.minecraft.core.BlockPos,net.minecraft.sounds.SoundEvent,net.minecraft.sounds.SoundSource,float,float)'
    // Explicit signature: Rhino cannot pick between relative(Direction, int) and relative(Direction.Axis, int)
    const RELATIVE = 'relative(net.minecraft.core.Direction,int)'
    const HEIGHT = 5

    // Outer ring of the 3x3x5 structure (every layer without its center), except the controller and the kinetic input, which stay real blocks.
    // The center column is one block behind the controller, the kinetic input two
    const outerRing = (controllerPos, front) => {
        const back = front.getOpposite()
        const side = front.getClockWise()
        const center = controllerPos.relative(back)
        const kinetic = center.relative(back)
        const result = []
        for (let y = 0; y < HEIGHT; y++) {
            for (let a = -1; a <= 1; a++) {
                for (let b = -1; b <= 1; b++) {
                    if (a === 0 && b === 0) continue
                    let pos = center.above(y)[RELATIVE](side, a)[RELATIVE](back, b)
                    if (pos.equals(controllerPos) || pos.equals(kinetic)) continue
                    result.push(pos)
                }
            }
        }
        return result
    }

    // Block particles over each block, about a quarter of a vanilla block break (64)
    const burst = (level, positions) => {
        positions.forEach(pos => {
            let state = level.getBlockState(pos)
            if (state.isAir()) return
            level.sendParticles(new $BlockParticleOption($ParticleTypes.BLOCK, state),
                pos.getX() + 0.5, pos.getY() + 0.5, pos.getZ() + 0.5,
                cfg.FORM_PARTICLES_PER_BLOCK, 0.3, 0.3, 0.3, 0.05)
        })
    }

    BlockEvents.rightClicked(cfg.MACHINE_ID, event => {
        if (event.hand !== $InteractionHand.MAIN_HAND) return
        const stack = event.item
        if (stack.isEmpty() || String(stack.getId()) !== cfg.FORM_TOOL) return
        const level = event.level
        const pos = event.block.getPos()
        const blockEntity = level.getBlockEntity(pos)
        if (!(blockEntity instanceof $MachineBlockEntity)) return
        const machine = blockEntity.getMetaMachine()
        if (machine.isFormed()) return
        const player = event.player
        player.swing(event.hand, true)
        if (!machine.checkPatternWithLock()) {
            player.displayClientMessage(Text.translatableWithFallback('message.kubejs.warden_chamber.incomplete',
                'The structure is not complete. Sneak and right-click the controller with an empty hand to preview it.'), true)
            return event.cancel()
        }

        // Effects first, while the structure blocks are still there; the proxy blocks replace them below in the same tick
        const front = machine.getFrontFacing().orElse($Direction.NORTH)
        burst(level, outerRing(pos, front))
        level[PLAY_SOUND](null, pos.relative(front.getOpposite()).above(2), $SoundEvents.STONE_BREAK, $SoundSource.BLOCKS, 1.0, 0.8)

        // The same steps as MBD2's own catalyst forming (MBDMultiblockMachine.useItemOn)
        machine.onStructureFormed()
        const saved = $MultiblockWorldSavedData.getOrCreate(level)
        saved.addMapping(machine.getMultiblockState())
        saved.removeAsyncLogic(machine)
        event.cancel()
    })
})()
