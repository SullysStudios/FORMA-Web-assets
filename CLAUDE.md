# Working on Lissome

Read AGENTS.md and ARCHITECTURE.md first. Run npm test to establish the baseline. Launch npm start to review the actual site. The working application source is in dist. There is no framework build step or transpiler.

For a first task, trace Liquid Knot from dist/presets.js to dist/lissome.js, then follow the homepage scene transfer into dist/editor.js. Verify the same preset can be exported and found through the local MCP.

When changing a scene, preserve existing IDs and previous saved projects. Work in the shared engine before generating modules. Test normal and reduced motion, phone and desktop layouts, keyboard activation and a full export/import cycle. Explain any tests you cannot perform.

For MCP work use mcp/worker/core.js and the matching transport. Keep stdio stdout free of logging. Use node mcp/scripts/local.mjs for the local server. Keep changes in the checkout unless explicitly asked to publish or change access.
