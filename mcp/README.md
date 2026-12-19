# Lissome Motion MCP

The private Worker and downloadable Node stdio server share worker/core.js and the same catalogue snapshot. Neither needs runtime packages or API keys. Read-only tools run in memory. They do not write to Lissome or client projects.

## Development

Run bash scripts/build.sh, node scripts/validate-artifact.mjs and node scripts/test.mjs. Use Node 20 or newer. Generated worker/index.js contains the portable file and private connection page. Edit the source files under worker and rebuild.

## Refreshing the catalogue

Run node scripts/sync.mjs /path/to/trusted/lissome/dist with ImageMagick installed. It reads the original project files, executes the trusted presets definitions locally, verifies that the export runtimes agree, then embeds the two renderer bodies and 118 thumbnails. Run the tests before publishing. Update count assertions and UI copy if the catalogue grows.

## Local connection

Save /lissome-mcp.mjs in a stable path. Start it through an MCP client with command node and the absolute path as the only argument. It reads newline-delimited JSON-RPC from standard input. The local snapshot needs no server access. Re-download after updates.

## Outputs

Use search_templates and get_template for discovery. preview_template returns the stock JPEG. mix_template returns a `forma/1` template file (older `{forma:2,options}` files still validate and import). generate_variations respects locked settings. For export_component, concatenate source from parts 1 through parts without separators. React output needs the companion module in the same directory. Keep essential headings and links in accessible HTML.

## Tools (1.2.0)

search_templates, get_template, preview_template, mix_template, generate_variations, export_component, get_motion_tokens, compose_scene, validate_file. Mix, variation and export tools accept `personality` (calm, luxury, playful, bold) and `recipe` (quiet-studio, clear-clinic, launch-night, weekend-club); explicit settings always win. The same engine powers the CLI in bin/lissome.mjs (see docs/CLI.md). The hosted Worker is not redeployed by these changes.
