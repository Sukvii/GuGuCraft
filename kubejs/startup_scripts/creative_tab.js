// Sequenced assembly transitional items (kubejs:incomplete_*) only exist mid-assembly, so they are kept out of the KubeJS creative tab and the
// creative search; client_scripts/emi_removal.js hides them from EMI with the same pattern
StartupEvents.modifyCreativeTab('kubejs:tab', event => {
    event.remove('/^kubejs:incomplete_/')
})
