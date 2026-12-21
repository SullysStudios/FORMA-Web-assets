// Mounts the motion token panel on a generated template page. Needs tokens.js, recipes.js and token-panel.js.
document.querySelectorAll('[data-token-panel]').forEach(host=>mountTokenPanel(host))
